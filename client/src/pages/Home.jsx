import { useState, useEffect } from 'react';
import { Card, Row, Col, Button, Space, Typography, Divider, Spin, message, Modal, Input, Popconfirm, Tag } from 'antd';
import { PlusOutlined, ShareAltOutlined, CopyOutlined, DeleteOutlined, LeftOutlined, RightOutlined } from '@ant-design/icons';
import { api } from '../api';
import MealSlot from '../components/MealSlot';
import NutritionLabel from '../components/NutritionLabel';
import dayjs from 'dayjs';

const dayNames = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

export default function Home() {
  const [plan, setPlan] = useState(null);
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [shareModal, setShareModal] = useState(false);
  const [shareUrl, setShareUrl] = useState('');

  const loadPlan = async () => {
    try {
      const [p, d] = await Promise.all([api.getCurrentPlan(), api.getDishes()]);
      setPlan(p);
      setDishes(d);
    } catch (e) {
      message.error('加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadPlan(); }, []);

  const handleSetMeal = async (dayId, mealType, dishId) => {
    await api.setMeal(dayId, mealType, dishId, 1);
    const p = await api.getPlan(plan.id);
    setPlan(p);
    message.success('已添加');
  };

  const handleRemoveMeal = async (mealId) => {
    await api.deleteMeal(mealId);
    const p = await api.getPlan(plan.id);
    setPlan(p);
  };

  const handleCopy = async () => {
    const nextMonday = dayjs(plan.week_start).add(7, 'day').format('YYYY-MM-DD');
    await api.copyPlan(plan.id, nextMonday);
    const p = await api.getCurrentPlan();
    setPlan(p);
    message.success('已复制到下周');
  };

  const handleShare = async () => {
    const result = await api.createShare(plan.id);
    setShareUrl(`${window.location.origin}/share/${result.token}`);
    setShareModal(true);
  };

  if (loading) return <Spin size="large" style={{ display: 'block', marginTop: 100 }} />;
  if (!plan) return <div>暂无计划</div>;

  const weekTotal = plan.days?.reduce((s, d) => ({
    calories: s.calories + (d.total?.calories || 0),
    protein: s.protein + (d.total?.protein || 0),
    fat: s.fat + (d.total?.fat || 0),
    carbs: s.carbs + (d.total?.carbs || 0),
    cost: s.cost + (d.total?.cost || 0),
  }), { calories: 0, protein: 0, fat: 0, carbs: 0, cost: 0 }) || { calories: 0, protein: 0, fat: 0, carbs: 0, cost: 0 };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Space>
          <Typography.Title level={4} style={{ margin: 0 }}>
            📅 {dayjs(plan.week_start).format('M月D日')} - {dayjs(plan.week_start).add(6, 'day').format('M月D日')}
          </Typography.Title>
          <Tag>{plan.name}</Tag>
        </Space>
        <Space>
          <Button icon={<CopyOutlined />} onClick={handleCopy}>复制到下周</Button>
          <Button icon={<ShareAltOutlined />} onClick={handleShare}>分享</Button>
        </Space>
      </div>

      {/* 本周汇总 */}
      <Card size="small" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
          <span>🔥 总热量 <b>{weekTotal.calories}</b> kcal</span>
          <span>🥩 蛋白质 <b>{weekTotal.protein}</b> g</span>
          <span>🧈 脂肪 <b>{weekTotal.fat}</b> g</span>
          <span>🌾 碳水 <b>{weekTotal.carbs}</b> g</span>
          <span>💰 总成本 <b>¥{weekTotal.cost}</b></span>
        </div>
      </Card>

      {/* 每日每餐 */}
      <Row gutter={[12, 12]}>
        {plan.days?.map(day => (
          <Col key={day.id} xs={24} sm={12} md={8} lg={6} xl={6}>
            <Card
              size="small"
              title={
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <b>{dayNames[day.day_of_week]}</b>
                  <small style={{ color: '#999' }}>{dayjs(day.date).format('M/D')}</small>
                </div>
              }
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {['breakfast', 'lunch', 'dinner'].map(mt => (
                  <MealSlot
                    key={mt}
                    dayId={day.id}
                    mealType={mt}
                    meal={day.meals?.find(m => m.meal_type === mt)}
                    dishes={dishes}
                    onSetMeal={handleSetMeal}
                    onRemoveMeal={handleRemoveMeal}
                  />
                ))}
              </div>
              {day.total && (
                <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid #f0f0f0', fontSize: 12, color: '#666' }}>
                  合计: 🔥{day.total.calories} 🥩{day.total.protein}g 💰¥{day.total.cost}
                </div>
              )}
            </Card>
          </Col>
        ))}
      </Row>

      {/* 营养详情 Modal */}
      <Modal
        title="分享周计划"
        open={shareModal}
        onCancel={() => setShareModal(false)}
        footer={[
          <Button key="copy" type="primary" onClick={() => {
            navigator.clipboard.writeText(shareUrl);
            message.success('链接已复制');
          }}>
            复制链接
          </Button>
        ]}
      >
        <p>将以下链接发送给朋友，对方可查看你的周计划：</p>
        <Input value={shareUrl} readOnly />
      </Modal>
    </div>
  );
}

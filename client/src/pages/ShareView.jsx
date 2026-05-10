import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Spin, Card, Row, Col, Tag, Typography, message } from 'antd';
import { api } from '../api';
import NutritionLabel from '../components/NutritionLabel';
import dayjs from 'dayjs';

const dayNames = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
const mealLabels = { breakfast: '早餐', lunch: '午餐', dinner: '晚餐' };
const mealColors = { breakfast: '#faad14', lunch: '#1890ff', dinner: '#ff4d4f' };

export default function ShareView() {
  const { token } = useParams();
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getShareData(token)
      .then(setPlan)
      .catch(e => { setError('链接已失效或不存在'); message.error('加载失败'); })
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) return <Spin size="large" style={{ display: 'block', marginTop: 100, textAlign: 'center' }} />;
  if (error) return <div style={{ textAlign: 'center', marginTop: 100, color: '#999' }}>{error}</div>;
  if (!plan) return null;

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <Typography.Title level={3}>📅 饮食计划分享</Typography.Title>
        <Typography.Text type="secondary">
          {dayjs(plan.week_start).format('M月D日')} - {dayjs(plan.week_start).add(6, 'day').format('M月D日')}
          {' · '}{plan.name}
        </Typography.Text>
      </div>

      <Row gutter={[12, 12]}>
        {plan.days?.map(day => (
          <Col key={day.id} xs={24} sm={12} md={8} lg={6}>
            <Card
              size="small"
              title={
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <b>{dayNames[day.day_of_week]}</b>
                  <small>{dayjs(day.date).format('M/D')}</small>
                </div>
              }
            >
              {['breakfast', 'lunch', 'dinner'].map(mt => {
                const meal = day.meals?.find(m => m.meal_type === mt);
                return (
                  <div key={mt} style={{ marginBottom: 8, padding: 8, background: '#fafafa', borderRadius: 6 }}>
                    <Tag color={mealColors[mt]} style={{ marginBottom: 4 }}>{mealLabels[mt]}</Tag>
                    {meal ? (
                      <div>
                        <div style={{ fontWeight: 500 }}>{meal.dish_name}</div>
                        {meal.nutrition && (
                          <div style={{ fontSize: 12, color: '#666', marginTop: 2 }}>
                            热量 {meal.nutrition.calories}kcal · 蛋白 {meal.nutrition.protein}g
                          </div>
                        )}
                      </div>
                    ) : (
                      <div style={{ color: '#ccc', fontSize: 12 }}>未安排</div>
                    )}
                  </div>
                );
              })}
            </Card>
          </Col>
        ))}
      </Row>

      {/* 周汇总 */}
      <Card size="small" style={{ marginTop: 16 }}>
        <Typography.Text strong>本周总计</Typography.Text>
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', marginTop: 8 }}>
          {(() => {
            const total = plan.days?.reduce((s, d) => {
              const dayMeals = d.meals || [];
              return {
                calories: s.calories + dayMeals.reduce((ss, m) => ss + (m.nutrition?.calories || 0) * (m.servings || 1), 0),
                protein: s.protein + dayMeals.reduce((ss, m) => ss + (m.nutrition?.protein || 0) * (m.servings || 1), 0),
                fat: s.fat + dayMeals.reduce((ss, m) => ss + (m.nutrition?.fat || 0) * (m.servings || 1), 0),
                carbs: s.carbs + dayMeals.reduce((ss, m) => ss + (m.nutrition?.carbs || 0) * (m.servings || 1), 0),
              };
            }, { calories: 0, protein: 0, fat: 0, carbs: 0 });
            return (
              <>
                <span>🔥 总热量 <b>{Math.round(total.calories)}</b> kcal</span>
                <span>🥩 蛋白质 <b>{Math.round(total.protein * 10) / 10}</b> g</span>
                <span>🧈 脂肪 <b>{Math.round(total.fat * 10) / 10}</b> g</span>
                <span>🌾 碳水 <b>{Math.round(total.carbs * 10) / 10}</b> g</span>
              </>
            );
          })()}
        </div>
      </Card>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Row, Col, Button, Modal, Descriptions, Spin, message, Empty, Segmented, Tag } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import DishCard from '../components/DishCard';
import NutritionLabel from '../components/NutritionLabel';

export default function Dishes() {
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);
  const [category, setCategory] = useState('全部');
  const navigate = useNavigate();

  const load = async () => {
    try {
      setDishes(await api.getDishes());
    } catch (e) {
      message.error('加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    await api.deleteDish(id);
    message.success('已删除');
    load();
  };

  // Extract unique categories
  const categories = ['全部', ...new Set(dishes.map(d => d.category).filter(Boolean))];
  const filtered = category === '全部' ? dishes : dishes.filter(d => d.category === category);

  if (loading) return <Spin size="large" style={{ display: 'block', marginTop: 100 }} />;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h3 style={{ margin: 0 }}>我的菜品 ({filtered.length})</h3>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/dishes/new')}>
          新建菜品
        </Button>
      </div>

      {categories.length > 1 && (
        <Segmented
          value={category}
          onChange={setCategory}
          options={categories.map(c => ({ label: c === '全部' ? `全部 (${dishes.length})` : c, value: c }))}
          style={{ marginBottom: 16 }}
        />
      )}

      {filtered.length === 0 ? (
        <Empty description={category === '全部' ? '还没有菜品，点击上方创建' : `暂无"${category}"分类的菜品`} />
      ) : (
        <Row gutter={[16, 16]}>
          {filtered.map(dish => (
            <Col key={dish.id} xs={24} sm={12} md={8} lg={6}>
              <DishCard
                dish={dish}
                onClick={() => setDetail(dish)}
                onEdit={() => navigate(`/dishes/${dish.id}/edit`)}
                onDelete={() => handleDelete(dish.id)}
              />
            </Col>
          ))}
        </Row>
      )}

      <Modal title={detail?.name} open={!!detail} onCancel={() => setDetail(null)} footer={null} width={500}>
        {detail && (
          <div>
            {detail.image_url && (
              <div style={{ textAlign: 'center', marginBottom: 16 }}>
                <img src={detail.image_url} alt={detail.name}
                  style={{ maxWidth: '100%', maxHeight: 250, borderRadius: 8, objectFit: 'cover' }} />
              </div>
            )}
            <Descriptions column={1} size="small">
              <Descriptions.Item label="分类">{detail.category || '-'}</Descriptions.Item>
              <Descriptions.Item label="描述">{detail.description || '-'}</Descriptions.Item>
              <Descriptions.Item label="份量">{detail.serving_size}</Descriptions.Item>
            </Descriptions>
            <h4 style={{ marginTop: 16 }}>食材</h4>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#fafafa' }}>
                  <th style={thStyle}>食材</th>
                  <th style={thStyle}>用量(g)</th>
                  <th style={thStyle}>热量</th>
                  <th style={thStyle}>蛋白质</th>
                </tr>
              </thead>
              <tbody>
                {detail.ingredients?.map(ing => (
                  <tr key={ing.id}>
                    <td style={tdStyle}>{ing.name}</td>
                    <td style={tdStyle}>{ing.amount_grams}</td>
                    <td style={tdStyle}>{Math.round(ing.amount_grams / 100 * ing.calories_100g)}</td>
                    <td style={tdStyle}>{Math.round(ing.amount_grams / 100 * ing.protein_100g * 10) / 10}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ marginTop: 16 }}>
              <h4>营养总计</h4>
              <NutritionLabel nutrition={detail.nutrition} size="large" />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

const thStyle = { padding: '6px 8px', textAlign: 'left', borderBottom: '1px solid #f0f0f0', fontSize: 12 };
const tdStyle = { padding: '6px 8px', borderBottom: '1px solid #f0f0f0', fontSize: 12 };

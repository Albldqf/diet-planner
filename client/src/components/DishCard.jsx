import { Card, Tag, Button, Popconfirm, Space } from 'antd';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import NutritionLabel from './NutritionLabel';

export default function DishCard({ dish, onClick, onEdit, onDelete }) {
  return (
    <Card
      hoverable
      size="small"
      onClick={onClick}
      cover={dish.image_url ? (
        <img alt={dish.name} src={dish.image_url}
          style={{ height: 140, objectFit: 'cover', borderRadius: '6px 6px 0 0' }} />
      ) : null}
      title={
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{dish.name}</span>
          <Space size={4}>
            <Tag>{dish.serving_size}</Tag>
            {onEdit && (
              <Button size="small" type="text" icon={<EditOutlined />}
                onClick={(e) => { e.stopPropagation(); onEdit(); }} />
            )}
            {onDelete && (
              <Popconfirm title="确定删除？" onConfirm={(e) => { e?.stopPropagation?.(); onDelete(); }}>
                <Button size="small" type="text" danger icon={<DeleteOutlined />}
                  onClick={(e) => e.stopPropagation()} />
              </Popconfirm>
            )}
          </Space>
        </div>
      }
    >
      {dish.category && (
        <div style={{ marginBottom: 6 }}>
          <Tag color="blue">{dish.category}</Tag>
        </div>
      )}
      {dish.ingredients && (
        <div style={{ marginBottom: 8, fontSize: 12, color: '#999' }}>
          {dish.ingredients.map(ing => ing.name).join('、')}
        </div>
      )}
      {dish.nutrition && <NutritionLabel nutrition={dish.nutrition} />}
    </Card>
  );
}

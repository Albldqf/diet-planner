import { useState } from 'react';
import { Card, Button, Select, Popconfirm, Tag } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import NutritionLabel from './NutritionLabel';

const mealLabels = { breakfast: '早餐', lunch: '午餐', dinner: '晚餐' };
const mealColors = { breakfast: '#faad14', lunch: '#1890ff', dinner: '#ff4d4f' };

export default function MealSlot({ dayId, mealType, meal, dishes, onSetMeal, onRemoveMeal }) {
  const [selecting, setSelecting] = useState(false);

  const handleSelect = (dishId) => {
    if (dishId) {
      onSetMeal(dayId, mealType, dishId);
    }
    setSelecting(false);
  };

  return (
    <Card
      size="small"
      title={
        <span>
          <Tag color={mealColors[mealType]}>{mealLabels[mealType]}</Tag>
        </span>
      }
      style={{ height: '100%' }}
    >
      {meal ? (
        <div>
          <div style={{ fontWeight: 500, marginBottom: 4 }}>{meal.dish_name}</div>
          {meal.nutrition && <NutritionLabel nutrition={meal.nutrition} />}
          <div style={{ marginTop: 8 }}>
            <Popconfirm title="确定移除此餐？" onConfirm={() => onRemoveMeal(meal.id)}>
              <Button size="small" danger icon={<DeleteOutlined />}>移除</Button>
            </Popconfirm>
          </div>
        </div>
      ) : selecting ? (
        <Select
          showSearch
          style={{ width: '100%' }}
          placeholder="搜索菜品..."
          optionFilterProp="label"
          onSelect={handleSelect}
          onBlur={() => setSelecting(false)}
          autoFocus
          options={dishes.map(d => ({ label: d.name, value: d.id }))}
        />
      ) : (
        <Button type="dashed" size="small" icon={<PlusOutlined />} onClick={() => setSelecting(true)} block>
          选择菜品
        </Button>
      )}
    </Card>
  );
}

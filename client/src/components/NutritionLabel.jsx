import { Progress, Tooltip } from 'antd';

const dailyGoals = { calories: 2000, protein: 60, fat: 65, carbs: 300 };

export default function NutritionLabel({ nutrition, size = 'small', showCost = true }) {
  if (!nutrition) return null;
  const items = [
    { label: '热量', value: nutrition.calories, unit: 'kcal', max: dailyGoals.calories, color: '#ff4d4f' },
    { label: '蛋白质', value: nutrition.protein, unit: 'g', max: dailyGoals.protein, color: '#1890ff' },
    { label: '脂肪', value: nutrition.fat, unit: 'g', max: dailyGoals.fat, color: '#faad14' },
    { label: '碳水', value: nutrition.carbs, unit: 'g', max: dailyGoals.carbs, color: '#52c41a' },
  ];

  if (size === 'small') {
    return (
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: 12, color: '#666' }}>
        {items.map(item => (
          <Tooltip key={item.label} title={`${item.label} ${item.value}${item.unit} / 每日目标 ${item.max}${item.unit}`}>
            <span>{item.label} <b>{item.value}</b>{item.unit}</span>
          </Tooltip>
        ))}
        {showCost && <span>💰 <b>¥{nutrition.cost}</b></span>}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {items.map(item => (
        <div key={item.label}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
            <span>{item.label}</span>
            <span><b>{item.value}</b>{item.unit} / {item.max}{item.unit}</span>
          </div>
          <Progress percent={Math.min(100, Math.round(item.value / item.max * 100))}
            strokeColor={item.color} size="small" showInfo={false} />
        </div>
      ))}
      {showCost && (
        <div style={{ marginTop: 4 }}>
          <span>💰 预估成本: <b>¥{nutrition.cost}</b></span>
        </div>
      )}
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Form, Input, InputNumber, Select, Button, Card, message, Spin, Divider, Tag, Upload } from 'antd';
import { PlusOutlined, DeleteOutlined, UploadOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import NutritionLabel from '../components/NutritionLabel';

export default function DishForm() {
  const [form] = Form.useForm();
  const [ingredients, setIngredients] = useState([]);
  const [dishIngredients, setDishIngredients] = useState([]);
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  useEffect(() => {
    const load = async () => {
      try {
        const [ings] = await Promise.all([
          api.getIngredients(),
        ]);
        setIngredients(ings);

        if (isEdit) {
          const dish = await api.getDish(id);
          form.setFieldsValue({
            name: dish.name,
            category: dish.category,
            description: dish.description,
            serving_size: dish.serving_size,
          });
          if (dish.image_url) setImageUrl(dish.image_url);
          setDishIngredients(dish.ingredients?.map(i => ({
            ingredient_id: i.id,
            name: i.name,
            amount_grams: i.amount_grams,
          })) || []);
        }
      } catch (e) {
        message.error('加载失败');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const calcPreviewNutrition = () => {
    let cal = 0, pro = 0, f = 0, c = 0, cost = 0;
    for (const ing of dishIngredients) {
      const ratio = ing.amount_grams / 100;
      const src = ingredients.find(i => i.id === ing.ingredient_id);
      if (src) {
        cal += ratio * src.calories_100g;
        pro += ratio * src.protein_100g;
        f += ratio * src.fat_100g;
        c += ratio * src.carbs_100g;
        cost += (ing.amount_grams / 1000) * src.price_per_kg;
      }
    }
    return { calories: Math.round(cal), protein: Math.round(pro * 10) / 10, fat: Math.round(f * 10) / 10, carbs: Math.round(c * 10) / 10, cost: Math.round(cost * 100) / 100 };
  };

  const addIngredient = (ingredientId) => {
    const ing = ingredients.find(i => i.id === ingredientId);
    if (!ing) return;
    if (dishIngredients.find(di => di.ingredient_id === ingredientId)) {
      message.warning('已添加该食材');
      return;
    }
    setDishIngredients([...dishIngredients, {
      ingredient_id: ing.id,
      name: ing.name,
      amount_grams: 100,
    }]);
  };

  const updateAmount = (idx, amount) => {
    const updated = [...dishIngredients];
    updated[idx] = { ...updated[idx], amount_grams: amount };
    setDishIngredients(updated);
  };

  const removeIngredient = (idx) => {
    setDishIngredients(dishIngredients.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);
      const data = {
        name: values.name,
        category: values.category || '',
        description: values.description,
        image_url: imageUrl,
        serving_size: values.serving_size,
        ingredients: dishIngredients.map(di => ({
          ingredient_id: di.ingredient_id,
          amount_grams: di.amount_grams,
        })),
      };
      if (isEdit) {
        await api.updateDish(id, data);
        message.success('已更新');
      } else {
        await api.createDish(data);
        message.success('已创建');
      }
      navigate('/dishes');
    } catch (e) {
      message.error('保存失败');
    } finally {
      setSaving(false);
    }
  };

  const preview = calcPreviewNutrition();

  if (loading) return <Spin size="large" style={{ display: 'block', marginTop: 100 }} />;

  return (
    <div style={{ maxWidth: 700, margin: '0 auto' }}>
      <h3>{isEdit ? '编辑菜品' : '新建菜品'}</h3>
      <Form form={form} layout="vertical" initialValues={{ serving_size: '1人份' }}>
        <Form.Item name="name" label="菜品名称" rules={[{ required: true, message: '请输入名称' }]}>
          <Input placeholder="如：番茄炒蛋" />
        </Form.Item>
        <Form.Item name="category" label="分类">
          <Select
            placeholder="选择或输入分类"
            mode="tags"
            maxCount={1}
            options={[
              { label: '家常菜', value: '家常菜' },
              { label: '快手菜', value: '快手菜' },
              { label: '汤羹', value: '汤羹' },
              { label: '主食', value: '主食' },
              { label: '凉菜', value: '凉菜' },
              { label: '烘焙', value: '烘焙' },
              { label: '饮品', value: '饮品' },
              { label: '减脂餐', value: '减脂餐' },
            ]}
          />
        </Form.Item>
        <Form.Item name="description" label="描述">
          <Input.TextArea rows={2} placeholder="简单描述一下这道菜" />
        </Form.Item>
        <Form.Item name="serving_size" label="份量">
          <Input placeholder="如：1人份、2人份" />
        </Form.Item>
        <Form.Item label="菜品图片">
          <Upload
            accept="image/*"
            showUploadList={false}
            beforeUpload={async (file) => {
              setUploading(true);
              try {
                const result = await api.uploadFile(file);
                setImageUrl(result.url);
                message.success('图片已上传');
              } catch (e) {
                message.error('上传失败');
              } finally {
                setUploading(false);
              }
              return false;
            }}
          >
            <Button icon={<UploadOutlined />} loading={uploading}>
              {imageUrl ? '更换图片' : '上传图片'}
            </Button>
          </Upload>
          {imageUrl && (
            <div style={{ marginTop: 8 }}>
              <img src={imageUrl} alt="preview" style={{ maxWidth: 200, maxHeight: 150, borderRadius: 6, objectFit: 'cover' }} />
            </div>
          )}
        </Form.Item>
      </Form>

      <Divider>食材配料</Divider>

      <Select
        showSearch
        style={{ width: '100%', marginBottom: 16 }}
        placeholder="搜索并添加食材..."
        optionFilterProp="label"
        onSelect={addIngredient}
        value={undefined}
        options={ingredients.map(i => ({ label: `${i.name} (${i.category})`, value: i.id }))}
      />

      {dishIngredients.length === 0 ? (
        <div style={{ color: '#999', textAlign: 'center', padding: 24 }}>从上方搜索添加食材</div>
      ) : (
        dishIngredients.map((di, idx) => (
          <Card key={idx} size="small" style={{ marginBottom: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Tag>{di.name}</Tag>
              <InputNumber
                min={1}
                max={5000}
                value={di.amount_grams}
                onChange={(v) => updateAmount(idx, v)}
                addonAfter="克"
                style={{ width: 160 }}
              />
              <Button type="text" danger icon={<DeleteOutlined />} onClick={() => removeIngredient(idx)} />
            </div>
          </Card>
        ))
      )}

      {dishIngredients.length > 0 && (
        <Card size="small" style={{ marginTop: 16 }}>
          <div style={{ fontWeight: 500, marginBottom: 8 }}>营养预览</div>
          <NutritionLabel nutrition={preview} size="large" />
        </Card>
      )}

      <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
        <Button type="primary" onClick={handleSave} loading={saving}>
          {isEdit ? '保存修改' : '创建菜品'}
        </Button>
        <Button onClick={() => navigate('/dishes')}>取消</Button>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, Select, message, Space, Tag, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { api } from '../api';

export default function Ingredients() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [categories, setCategories] = useState([]);
  const [form] = Form.useForm();

  const load = async () => {
    try {
      const [ings, cats] = await Promise.all([api.getIngredients(), api.getCategories()]);
      setData(ings);
      setCategories(cats);
    } catch (e) {
      message.error('加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    setModalOpen(true);
  };

  const openEdit = (record) => {
    setEditing(record);
    form.setFieldsValue(record);
    setModalOpen(true);
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      if (editing) {
        await api.updateIngredient(editing.id, values);
        message.success('已更新');
      } else {
        await api.createIngredient(values);
        message.success('已创建');
      }
      setModalOpen(false);
      load();
    } catch (e) {
      message.error('操作失败');
    }
  };

  const handleDelete = async (id) => {
    await api.deleteIngredient(id);
    message.success('已删除');
    load();
  };

  const columns = [
    { title: '名称', dataIndex: 'name', key: 'name', width: 120 },
    { title: '分类', dataIndex: 'category', key: 'category', width: 80,
      render: (v) => <Tag>{v}</Tag> },
    { title: '热量(kcal)', dataIndex: 'calories_100g', key: 'calories_100g', width: 100, sorter: (a, b) => a.calories_100g - b.calories_100g },
    { title: '蛋白(g)', dataIndex: 'protein_100g', key: 'protein_100g', width: 80 },
    { title: '脂肪(g)', dataIndex: 'fat_100g', key: 'fat_100g', width: 80 },
    { title: '碳水(g)', dataIndex: 'carbs_100g', key: 'carbs_100g', width: 80 },
    { title: '纤维(g)', dataIndex: 'fiber_100g', key: 'fiber_100g', width: 80 },
    { title: '单价(元/kg)', dataIndex: 'price_per_kg', key: 'price_per_kg', width: 100 },
    { title: '操作', key: 'action', width: 100,
      render: (_, record) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(record)} />
          <Popconfirm title="确定删除？" onConfirm={() => handleDelete(record.id)}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h3>食材库 ({data.length})</h3>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>添加食材</Button>
      </div>

      <Table
        dataSource={data}
        columns={columns}
        rowKey="id"
        loading={loading}
        size="small"
        pagination={{ pageSize: 50 }}
        scroll={{ x: 900 }}
      />

      <Modal
        title={editing ? '编辑食材' : '添加食材'}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        width={500}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="名称" rules={[{ required: true }]}>
            <Input placeholder="食材名称" />
          </Form.Item>
          <Form.Item name="category" label="分类" rules={[{ required: true }]}>
            <Select
              placeholder="选择或输入分类"
              mode="tags"
              maxCount={1}
              options={categories.map(c => ({ label: c, value: c }))}
            />
          </Form.Item>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="calories_100g" label="热量(kcal/100g)">
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="protein_100g" label="蛋白质(g/100g)">
              <InputNumber min={0} step={0.1} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="fat_100g" label="脂肪(g/100g)">
              <InputNumber min={0} step={0.1} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="carbs_100g" label="碳水(g/100g)">
              <InputNumber min={0} step={0.1} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="fiber_100g" label="膳食纤维(g/100g)">
              <InputNumber min={0} step={0.1} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="price_per_kg" label="单价(元/kg)">
              <InputNumber min={0} step={0.5} style={{ width: '100%' }} />
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </div>
  );
}

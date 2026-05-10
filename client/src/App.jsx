import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { Layout, Menu } from 'antd';
import { CalendarOutlined, OrderedListOutlined, CoffeeOutlined } from '@ant-design/icons';
import Home from './pages/Home';
import Dishes from './pages/Dishes';
import DishForm from './pages/DishForm';
import Ingredients from './pages/Ingredients';
import ShareView from './pages/ShareView';

const { Header, Content } = Layout;

const menuItems = [
  { key: '/', icon: <CalendarOutlined />, label: <Link to="/">周计划</Link> },
  { key: '/dishes', icon: <CoffeeOutlined />, label: <Link to="/dishes">菜品库</Link> },
  { key: '/ingredients', icon: <OrderedListOutlined />, label: <Link to="/ingredients">食材库</Link> },
];

export default function App() {
  const location = useLocation();
  const selectedKey = '/' + location.pathname.split('/')[1];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', alignItems: 'center', padding: '0 20px' }}>
        <h2 style={{ color: '#fff', margin: '0 24px 0 0', whiteSpace: 'nowrap' }}>🥗 饮食计划</h2>
        <Menu
          theme="dark"
          mode="horizontal"
          selectedKeys={[selectedKey]}
          items={menuItems}
          style={{ flex: 1, minWidth: 0 }}
        />
      </Header>
      <Content style={{ padding: '24px', maxWidth: 1200, margin: '0 auto', width: '100%' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dishes" element={<Dishes />} />
          <Route path="/dishes/new" element={<DishForm />} />
          <Route path="/dishes/:id/edit" element={<DishForm />} />
          <Route path="/ingredients" element={<Ingredients />} />
          <Route path="/share/:token" element={<ShareView />} />
        </Routes>
      </Content>
    </Layout>
  );
}

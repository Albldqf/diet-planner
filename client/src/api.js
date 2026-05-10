const BASE = '/api';

async function get(url) {
  const res = await fetch(BASE + url);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

async function post(url, data) {
  const res = await fetch(BASE + url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

async function put(url, data) {
  const res = await fetch(BASE + url, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

async function del(url) {
  const res = await fetch(BASE + url, { method: 'DELETE' });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

async function uploadFile(file) {
  const form = new FormData();
  form.append('file', file);
  const res = await fetch(BASE + '/upload', { method: 'POST', body: form });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export const api = {
  // 食材
  getIngredients: (cat) => get(`/ingredients${cat ? `?category=${cat}` : ''}`),
  getCategories: () => get('/ingredients/categories'),
  createIngredient: (data) => post('/ingredients', data),
  updateIngredient: (id, data) => put(`/ingredients/${id}`, data),
  deleteIngredient: (id) => del(`/ingredients/${id}`),

  // 菜品
  uploadFile,
  getDishes: () => get('/dishes'),
  getDish: (id) => get(`/dishes/${id}`),
  createDish: (data) => post('/dishes', data),
  updateDish: (id, data) => put(`/dishes/${id}`, data),
  deleteDish: (id) => del(`/dishes/${id}`),

  // 周计划
  getPlans: () => get('/plans'),
  getCurrentPlan: () => get('/plans/current'),
  getPlan: (id) => get(`/plans/${id}`),
  createPlan: (data) => post('/plans', data),
  deletePlan: (id) => del(`/plans/${id}`),
  copyPlan: (id, week_start) => post(`/plans/${id}/copy`, { week_start }),

  // 餐食
  setMeal: (day_id, meal_type, dish_id, servings) => post('/meals', { day_id, meal_type, dish_id, servings }),
  deleteMeal: (id) => del(`/meals/${id}`),

  // 分享
  createShare: (plan_id) => post('/share', { plan_id }),
  getShareData: (token) => get(`/share/data/${token}`),
};

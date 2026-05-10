import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';
import db from './db.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3001;

// Ensure uploads directory exists
const uploadsDir = join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = file.originalname.split('.').pop() || 'jpg';
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`);
  },
});
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('只允许上传图片文件'), false);
  },
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

const app = express();

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));

// ========== 食材 API ==========

app.get('/api/ingredients', (req, res) => {
  const { category } = req.query;
  let rows;
  if (category) {
    rows = db.prepare('SELECT * FROM ingredients WHERE category = ? ORDER BY name').all(category);
  } else {
    rows = db.prepare('SELECT * FROM ingredients ORDER BY category, name').all();
  }
  res.json(rows);
});

app.get('/api/ingredients/categories', (req, res) => {
  const rows = db.prepare('SELECT DISTINCT category FROM ingredients ORDER BY category').all();
  res.json(rows.map(r => r.category));
});

app.post('/api/ingredients', (req, res) => {
  const { name, category, calories_100g, protein_100g, fat_100g, carbs_100g, fiber_100g, price_per_kg } = req.body;
  try {
    const result = db.prepare(
      'INSERT INTO ingredients (name, category, calories_100g, protein_100g, fat_100g, carbs_100g, fiber_100g, price_per_kg) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(name, category, calories_100g || 0, protein_100g || 0, fat_100g || 0, carbs_100g || 0, fiber_100g || 0, price_per_kg || 0);
    res.json({ id: result.lastInsertRowid });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.put('/api/ingredients/:id', (req, res) => {
  const { name, category, calories_100g, protein_100g, fat_100g, carbs_100g, fiber_100g, price_per_kg } = req.body;
  try {
    db.prepare(
      'UPDATE ingredients SET name=?, category=?, calories_100g=?, protein_100g=?, fat_100g=?, carbs_100g=?, fiber_100g=?, price_per_kg=? WHERE id=?'
    ).run(name, category, calories_100g, protein_100g, fat_100g, carbs_100g, fiber_100g, price_per_kg, req.params.id);
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.delete('/api/ingredients/:id', (req, res) => {
  db.prepare('DELETE FROM ingredients WHERE id=?').run(req.params.id);
  res.json({ ok: true });
});

// ========== 文件上传 ==========

app.post('/api/upload', (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message });
    if (!req.file) return res.status(400).json({ error: '请选择图片' });
    res.json({ url: `/uploads/${req.file.filename}` });
  });
});

// ========== 菜品 API ==========

app.get('/api/dishes', (req, res) => {
  const dishes = db.prepare('SELECT * FROM dishes ORDER BY created_at DESC').all();
  // Attach ingredients and nutrition for each dish
  const getIngredients = db.prepare(`
    SELECT di.amount_grams, i.* FROM dish_ingredients di
    JOIN ingredients i ON di.ingredient_id = i.id
    WHERE di.dish_id = ?
  `);
  for (const dish of dishes) {
    const ings = getIngredients.all(dish.id);
    dish.ingredients = ings;
    dish.nutrition = calculateNutrition(ings);
  }
  res.json(dishes);
});

app.get('/api/dishes/:id', (req, res) => {
  const dish = db.prepare('SELECT * FROM dishes WHERE id=?').get(req.params.id);
  if (!dish) return res.status(404).json({ error: 'not found' });
  const ings = db.prepare(`
    SELECT di.amount_grams, i.* FROM dish_ingredients di
    JOIN ingredients i ON di.ingredient_id = i.id
    WHERE di.dish_id = ?
  `).all(dish.id);
  dish.ingredients = ings;
  dish.nutrition = calculateNutrition(ings);
  res.json(dish);
});

app.post('/api/dishes', (req, res) => {
  const { name, category, description, image_url, serving_size, ingredients } = req.body;
  const tx = db.transaction(() => {
    const result = db.prepare(
      'INSERT INTO dishes (name, category, description, image_url, serving_size) VALUES (?, ?, ?, ?, ?)'
    ).run(name, category || '', description || '', image_url || '', serving_size || '1人份');
    const dishId = result.lastInsertRowid;
    if (ingredients && ingredients.length > 0) {
      const insert = db.prepare('INSERT INTO dish_ingredients (dish_id, ingredient_id, amount_grams) VALUES (?, ?, ?)');
      for (const ing of ingredients) {
        insert.run(dishId, ing.ingredient_id, ing.amount_grams);
      }
    }
    return dishId;
  });
  const dishId = tx();
  res.json({ id: dishId });
});

app.put('/api/dishes/:id', (req, res) => {
  const { name, category, description, image_url, serving_size, ingredients } = req.body;
  const tx = db.transaction(() => {
    db.prepare('UPDATE dishes SET name=?, category=?, description=?, image_url=?, serving_size=? WHERE id=?')
      .run(name, category || '', description || '', image_url || '', serving_size || '1人份', req.params.id);
    db.prepare('DELETE FROM dish_ingredients WHERE dish_id=?').run(req.params.id);
    if (ingredients && ingredients.length > 0) {
      const insert = db.prepare('INSERT INTO dish_ingredients (dish_id, ingredient_id, amount_grams) VALUES (?, ?, ?)');
      for (const ing of ingredients) {
        insert.run(req.params.id, ing.ingredient_id, ing.amount_grams);
      }
    }
  });
  tx();
  res.json({ ok: true });
});

app.delete('/api/dishes/:id', (req, res) => {
  db.prepare('DELETE FROM dishes WHERE id=?').run(req.params.id);
  res.json({ ok: true });
});

// ========== 周计划 API ==========

app.get('/api/plans', (req, res) => {
  const plans = db.prepare('SELECT * FROM weekly_plans ORDER BY week_start DESC').all();
  res.json(plans);
});

function buildPlanDetail(planId) {
  const plan = db.prepare('SELECT * FROM weekly_plans WHERE id=?').get(planId);
  if (!plan) return null;
  const days = db.prepare('SELECT * FROM plan_days WHERE plan_id=? ORDER BY day_of_week').all(plan.id);
  const getMeals = db.prepare(`
    SELECT pm.*, d.name as dish_name FROM plan_meals pm
    JOIN dishes d ON pm.dish_id = d.id
    WHERE pm.day_id = ?
  `);
  const getDishDetail = db.prepare(`
    SELECT di.amount_grams, i.* FROM dish_ingredients di
    JOIN ingredients i ON di.ingredient_id = i.id
    WHERE di.dish_id = ?
  `);
  for (const day of days) {
    const meals = getMeals.all(day.id);
    for (const meal of meals) {
      const ings = getDishDetail.all(meal.dish_id);
      meal.nutrition = calculateNutrition(ings);
      meal.ingredients = ings;
    }
    day.meals = meals;
    day.total = {
      calories: Math.round(meals.reduce((s, m) => s + (m.nutrition?.calories || 0) * m.servings, 0)),
      protein: Math.round(meals.reduce((s, m) => s + (m.nutrition?.protein || 0) * m.servings, 0) * 10) / 10,
      fat: Math.round(meals.reduce((s, m) => s + (m.nutrition?.fat || 0) * m.servings, 0) * 10) / 10,
      carbs: Math.round(meals.reduce((s, m) => s + (m.nutrition?.carbs || 0) * m.servings, 0) * 10) / 10,
      cost: Math.round(meals.reduce((s, m) => s + (m.nutrition?.cost || 0) * m.servings, 0) * 100) / 100,
    };
  }
  plan.days = days;
  return plan;
}

app.get('/api/plans/current', (req, res) => {
  const monday = getMonday(new Date());
  let plan = db.prepare('SELECT * FROM weekly_plans WHERE week_start = ?').get(monday);
  if (!plan) {
    const result = db.prepare('INSERT INTO weekly_plans (week_start, name) VALUES (?, ?)').run(monday, '本周计划');
    createPlanDays(result.lastInsertRowid, monday);
    plan = buildPlanDetail(result.lastInsertRowid);
  } else {
    plan = buildPlanDetail(plan.id);
  }
  res.json(plan);
});

app.post('/api/plans', (req, res) => {
  const { week_start, name } = req.body;
  const result = db.prepare('INSERT INTO weekly_plans (week_start, name) VALUES (?, ?)').run(week_start, name || '');
  const planId = result.lastInsertRowid;
  createPlanDays(planId, week_start);
  res.json({ id: planId });
});

app.get('/api/plans/:id', (req, res) => {
  const plan = buildPlanDetail(req.params.id);
  if (!plan) return res.status(404).json({ error: 'not found' });
  res.json(plan);
});

app.delete('/api/plans/:id', (req, res) => {
  db.prepare('DELETE FROM weekly_plans WHERE id=?').run(req.params.id);
  res.json({ ok: true });
});

app.post('/api/plans/:id/copy', (req, res) => {
  const source = db.prepare('SELECT * FROM weekly_plans WHERE id=?').get(req.params.id);
  if (!source) return res.status(404).json({ error: 'not found' });

  const newWeekStart = req.body.week_start;
  const tx = db.transaction(() => {
    const result = db.prepare('INSERT INTO weekly_plans (week_start, name) VALUES (?, ?)')
      .run(newWeekStart, source.name + '(复制)');
    const newId = result.lastInsertRowid;
    createPlanDays(newId, newWeekStart);

    // Copy meals
    const days = db.prepare('SELECT * FROM plan_days WHERE plan_id=?').all(source.id);
    const newDays = db.prepare('SELECT * FROM plan_days WHERE plan_id=?').all(newId);
    const getMeals = db.prepare('SELECT * FROM plan_meals WHERE day_id=?');
    const insertMeal = db.prepare('INSERT INTO plan_meals (day_id, meal_type, dish_id, servings) VALUES (?, ?, ?, ?)');

    for (let i = 0; i < days.length; i++) {
      const meals = getMeals.all(days[i].id);
      for (const meal of meals) {
        insertMeal.run(newDays[i].id, meal.meal_type, meal.dish_id, meal.servings);
      }
    }
    return newId;
  });
  res.json({ id: tx() });
});

// ========== 餐食 API ==========

app.post('/api/meals', (req, res) => {
  const { day_id, meal_type, dish_id, servings } = req.body;
  // Delete existing meal of same day + type (replace)
  db.prepare('DELETE FROM plan_meals WHERE day_id=? AND meal_type=?').run(day_id, meal_type);
  const result = db.prepare('INSERT INTO plan_meals (day_id, meal_type, dish_id, servings) VALUES (?, ?, ?, ?)')
    .run(day_id, meal_type, dish_id, servings || 1);
  res.json({ id: result.lastInsertRowid });
});

app.delete('/api/meals/:id', (req, res) => {
  db.prepare('DELETE FROM plan_meals WHERE id=?').run(req.params.id);
  res.json({ ok: true });
});

// ========== 分享 API ==========

app.post('/api/share', (req, res) => {
  const { plan_id } = req.body;
  const token = uuidv4().replace(/-/g, '').slice(0, 12);
  db.prepare('INSERT INTO share_tokens (plan_id, token) VALUES (?, ?)').run(plan_id, token);
  res.json({ token, url: `/share/${token}` });
});

app.get('/api/share/data/:token', (req, res) => {
  const st = db.prepare('SELECT * FROM share_tokens WHERE token=? AND is_active=1').get(req.params.token);
  if (!st) return res.status(404).json({ error: '链接已失效' });

  const plan = db.prepare('SELECT * FROM weekly_plans WHERE id=?').get(st.plan_id);
  if (!plan) return res.status(404).json({ error: '计划不存在' });

  const days = db.prepare('SELECT * FROM plan_days WHERE plan_id=? ORDER BY day_of_week').all(plan.id);
  const getMeals = db.prepare(`
    SELECT pm.*, d.name as dish_name FROM plan_meals pm
    JOIN dishes d ON pm.dish_id = d.id
    WHERE pm.day_id = ?
  `);
  const getDishDetail = db.prepare(`
    SELECT di.amount_grams, i.* FROM dish_ingredients di
    JOIN ingredients i ON di.ingredient_id = i.id
    WHERE di.dish_id = ?
  `);

  for (const day of days) {
    const meals = getMeals.all(day.id);
    for (const meal of meals) {
      const ings = getDishDetail.all(meal.dish_id);
      meal.nutrition = calculateNutrition(ings);
    }
    day.meals = meals;
  }
  plan.days = days;
  res.json(plan);
});

// ========== 工具函数 ==========

function calculateNutrition(ingredients) {
  let calories = 0, protein = 0, fat = 0, carbs = 0, fiber = 0, cost = 0;
  for (const ing of ingredients) {
    const ratio = ing.amount_grams / 100;
    calories += ratio * (ing.calories_100g || 0);
    protein += ratio * (ing.protein_100g || 0);
    fat += ratio * (ing.fat_100g || 0);
    carbs += ratio * (ing.carbs_100g || 0);
    fiber += ratio * (ing.fiber_100g || 0);
    cost += (ing.amount_grams / 1000) * (ing.price_per_kg || 0);
  }
  return {
    calories: Math.round(calories),
    protein: Math.round(protein * 10) / 10,
    fat: Math.round(fat * 10) / 10,
    carbs: Math.round(carbs * 10) / 10,
    fiber: Math.round(fiber * 10) / 10,
    cost: Math.round(cost * 100) / 100,
  };
}

function getMonday(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(d.setDate(diff));
  return monday.toISOString().slice(0, 10);
}

function createPlanDays(planId, weekStart) {
  const insert = db.prepare('INSERT INTO plan_days (plan_id, date, day_of_week) VALUES (?, ?, ?)');
  const start = new Date(weekStart);
  const dayNames = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    insert.run(planId, d.toISOString().slice(0, 10), i);
  }
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

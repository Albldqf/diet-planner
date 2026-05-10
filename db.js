import Database from 'better-sqlite3';
import { seedIngredients } from './seed-data.js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const db = new Database(join(__dirname, 'data.db'));

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS ingredients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL,
    calories_100g REAL NOT NULL DEFAULT 0,
    protein_100g REAL NOT NULL DEFAULT 0,
    fat_100g REAL NOT NULL DEFAULT 0,
    carbs_100g REAL NOT NULL DEFAULT 0,
    fiber_100g REAL NOT NULL DEFAULT 0,
    price_per_kg REAL NOT NULL DEFAULT 0,
    unit TEXT NOT NULL DEFAULT '克'
  );

  CREATE TABLE IF NOT EXISTS dishes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT DEFAULT '',
    description TEXT DEFAULT '',
    image_url TEXT DEFAULT '',
    serving_size TEXT DEFAULT '1人份',
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS dish_ingredients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dish_id INTEGER NOT NULL,
    ingredient_id INTEGER NOT NULL,
    amount_grams REAL NOT NULL DEFAULT 100,
    FOREIGN KEY (dish_id) REFERENCES dishes(id) ON DELETE CASCADE,
    FOREIGN KEY (ingredient_id) REFERENCES ingredients(id)
  );

  CREATE TABLE IF NOT EXISTS weekly_plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    week_start TEXT NOT NULL,
    name TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS plan_days (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    plan_id INTEGER NOT NULL,
    date TEXT NOT NULL,
    day_of_week INTEGER NOT NULL CHECK(day_of_week BETWEEN 0 AND 6),
    FOREIGN KEY (plan_id) REFERENCES weekly_plans(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS plan_meals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    day_id INTEGER NOT NULL,
    meal_type TEXT NOT NULL CHECK(meal_type IN ('breakfast', 'lunch', 'dinner')),
    dish_id INTEGER NOT NULL,
    servings REAL NOT NULL DEFAULT 1,
    FOREIGN KEY (day_id) REFERENCES plan_days(id) ON DELETE CASCADE,
    FOREIGN KEY (dish_id) REFERENCES dishes(id)
  );

  CREATE TABLE IF NOT EXISTS share_tokens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    plan_id INTEGER NOT NULL,
    token TEXT NOT NULL UNIQUE,
    created_at TEXT DEFAULT (datetime('now', 'localtime')),
    expires_at TEXT,
    is_active INTEGER DEFAULT 1,
    FOREIGN KEY (plan_id) REFERENCES weekly_plans(id) ON DELETE CASCADE
  );
`);

// Migration: add category column to dishes if missing
try {
  db.prepare("ALTER TABLE dishes ADD COLUMN category TEXT DEFAULT ''").run();
} catch { /* column already exists */ }

// Seed ingredients if table is empty
const count = db.prepare('SELECT COUNT(*) as cnt FROM ingredients').get();
if (count.cnt === 0) {
  const insert = db.prepare(
    'INSERT INTO ingredients (name, category, calories_100g, protein_100g, fat_100g, carbs_100g, fiber_100g, price_per_kg, unit) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  const tx = db.transaction(() => {
    for (const item of seedIngredients) {
      insert.run(item.name, item.category, item.calories, item.protein, item.fat, item.carbs, item.fiber, item.price, '克');
    }
  });
  tx();
  console.log(`Seeded ${seedIngredients.length} ingredients`);
}

export default db;

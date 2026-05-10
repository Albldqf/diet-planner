// 中国常见食材营养数据（每100g含量）
// 数据参考：中国食物成分表

export const seedIngredients = [
  // === 主食 ===
  { name: '白米饭', category: '主食', calories: 116, protein: 2.6, fat: 0.3, carbs: 25.9, fiber: 0.3, price: 5 },
  { name: '糙米', category: '主食', calories: 111, protein: 2.5, fat: 0.9, carbs: 23.0, fiber: 2.5, price: 10 },
  { name: '面条(煮)', category: '主食', calories: 110, protein: 3.4, fat: 0.3, carbs: 24.3, fiber: 0.4, price: 6 },
  { name: '馒头', category: '主食', calories: 221, protein: 7.0, fat: 1.1, carbs: 45.7, fiber: 1.0, price: 8 },
  { name: '全麦面包', category: '主食', calories: 246, protein: 8.5, fat: 3.4, carbs: 44.0, fiber: 5.0, price: 30 },
  { name: '红薯', category: '主食', calories: 86, protein: 1.6, fat: 0.1, carbs: 20.1, fiber: 3.0, price: 6 },
  { name: '土豆', category: '主食', calories: 81, protein: 2.0, fat: 0.1, carbs: 17.5, fiber: 1.5, price: 4 },
  { name: '燕麦片', category: '主食', calories: 377, protein: 13.5, fat: 6.7, carbs: 66.3, fiber: 10.6, price: 20 },
  { name: '玉米', category: '主食', calories: 112, protein: 4.0, fat: 1.2, carbs: 22.8, fiber: 2.9, price: 8 },
  { name: '小米', category: '主食', calories: 361, protein: 9.0, fat: 3.1, carbs: 73.5, fiber: 1.6, price: 12 },

  // === 蔬菜 ===
  { name: '番茄', category: '蔬菜', calories: 19, protein: 0.9, fat: 0.2, carbs: 4.0, fiber: 0.5, price: 8 },
  { name: '黄瓜', category: '蔬菜', calories: 16, protein: 0.7, fat: 0.1, carbs: 3.6, fiber: 0.7, price: 6 },
  { name: '大白菜', category: '蔬菜', calories: 17, protein: 1.5, fat: 0.1, carbs: 3.1, fiber: 1.2, price: 3 },
  { name: '菠菜', category: '蔬菜', calories: 24, protein: 2.6, fat: 0.3, carbs: 4.5, fiber: 1.7, price: 10 },
  { name: '西兰花', category: '蔬菜', calories: 36, protein: 4.1, fat: 0.6, carbs: 4.3, fiber: 1.8, price: 12 },
  { name: '生菜', category: '蔬菜', calories: 15, protein: 1.3, fat: 0.2, carbs: 2.9, fiber: 1.0, price: 8 },
  { name: '胡萝卜', category: '蔬菜', calories: 41, protein: 1.0, fat: 0.2, carbs: 9.6, fiber: 1.1, price: 5 },
  { name: '洋葱', category: '蔬菜', calories: 40, protein: 1.1, fat: 0.1, carbs: 9.3, fiber: 1.7, price: 5 },
  { name: '青椒', category: '蔬菜', calories: 22, protein: 1.0, fat: 0.2, carbs: 4.6, fiber: 1.8, price: 10 },
  { name: '茄子', category: '蔬菜', calories: 25, protein: 1.0, fat: 0.2, carbs: 5.7, fiber: 1.1, price: 7 },
  { name: '芹菜', category: '蔬菜', calories: 16, protein: 0.7, fat: 0.1, carbs: 3.4, fiber: 1.6, price: 6 },
  { name: '豆芽', category: '蔬菜', calories: 20, protein: 2.1, fat: 0.1, carbs: 2.9, fiber: 1.5, price: 4 },
  { name: '蘑菇', category: '蔬菜', calories: 20, protein: 2.7, fat: 0.3, carbs: 2.0, fiber: 1.0, price: 15 },
  { name: '豆腐', category: '蔬菜', calories: 81, protein: 8.1, fat: 3.7, carbs: 4.2, fiber: 0.4, price: 6 },
  { name: '冬瓜', category: '蔬菜', calories: 12, protein: 0.4, fat: 0.1, carbs: 2.6, fiber: 0.7, price: 4 },
  { name: '南瓜', category: '蔬菜', calories: 26, protein: 1.0, fat: 0.1, carbs: 6.5, fiber: 0.8, price: 5 },
  { name: '油菜', category: '蔬菜', calories: 23, protein: 1.8, fat: 0.5, carbs: 3.8, fiber: 1.1, price: 6 },
  { name: '蒜薹', category: '蔬菜', calories: 61, protein: 2.0, fat: 0.1, carbs: 15.4, fiber: 1.5, price: 12 },
  { name: '藕', category: '蔬菜', calories: 73, protein: 1.9, fat: 0.1, carbs: 16.4, fiber: 1.2, price: 8 },

  // === 肉类 ===
  { name: '鸡胸肉', category: '肉类', calories: 133, protein: 31.0, fat: 1.2, carbs: 0, fiber: 0, price: 25 },
  { name: '鸡腿肉', category: '肉类', calories: 181, protein: 20.0, fat: 11.0, carbs: 0, fiber: 0, price: 22 },
  { name: '鸡蛋', category: '肉类', calories: 144, protein: 13.3, fat: 8.8, carbs: 2.8, fiber: 0, price: 12 },
  { name: '猪瘦肉', category: '肉类', calories: 143, protein: 20.3, fat: 6.2, carbs: 1.5, fiber: 0, price: 30 },
  { name: '猪五花肉', category: '肉类', calories: 395, protein: 14.0, fat: 37.0, carbs: 0, fiber: 0, price: 28 },
  { name: '猪排骨', category: '肉类', calories: 264, protein: 18.3, fat: 20.4, carbs: 1.7, fiber: 0, price: 45 },
  { name: '牛肉(瘦)', category: '肉类', calories: 125, protein: 20.2, fat: 4.2, carbs: 0.2, fiber: 0, price: 60 },
  { name: '牛腩', category: '肉类', calories: 210, protein: 19.0, fat: 15.0, carbs: 0, fiber: 0, price: 50 },
  { name: '羊肉', category: '肉类', calories: 203, protein: 19.0, fat: 14.1, carbs: 0, fiber: 0, price: 55 },
  { name: '虾仁', category: '肉类', calories: 93, protein: 18.6, fat: 0.8, carbs: 2.8, fiber: 0, price: 70 },
  { name: '三文鱼', category: '肉类', calories: 139, protein: 21.3, fat: 6.3, carbs: 0, fiber: 0, price: 100 },
  { name: '带鱼', category: '肉类', calories: 127, protein: 17.7, fat: 4.9, carbs: 3.1, fiber: 0, price: 30 },

  // === 豆/奶/坚果 ===
  { name: '纯牛奶', category: '豆奶坚果', calories: 65, protein: 3.0, fat: 3.5, carbs: 5.0, fiber: 0, price: 15 },
  { name: '酸奶(无糖)', category: '豆奶坚果', calories: 72, protein: 2.5, fat: 3.0, carbs: 8.0, fiber: 0, price: 20 },
  { name: '黄豆', category: '豆奶坚果', calories: 390, protein: 35.0, fat: 16.0, carbs: 34.0, fiber: 10.0, price: 12 },
  { name: '豆腐干', category: '豆奶坚果', calories: 140, protein: 16.2, fat: 7.0, carbs: 4.6, fiber: 0.8, price: 15 },
  { name: '核桃', category: '豆奶坚果', calories: 627, protein: 14.9, fat: 58.8, carbs: 19.1, fiber: 6.4, price: 60 },
  { name: '杏仁', category: '豆奶坚果', calories: 578, protein: 22.5, fat: 45.4, carbs: 20.0, fiber: 8.0, price: 80 },
  { name: '花生', category: '豆奶坚果', calories: 563, protein: 25.8, fat: 44.4, carbs: 21.0, fiber: 8.5, price: 20 },

  // === 水果 ===
  { name: '苹果', category: '水果', calories: 53, protein: 0.2, fat: 0.2, carbs: 13.5, fiber: 2.0, price: 10 },
  { name: '香蕉', category: '水果', calories: 93, protein: 1.4, fat: 0.2, carbs: 22.0, fiber: 1.7, price: 8 },
  { name: '橙子', category: '水果', calories: 48, protein: 0.8, fat: 0.2, carbs: 11.0, fiber: 2.1, price: 12 },
  { name: '葡萄', category: '水果', calories: 44, protein: 0.5, fat: 0.2, carbs: 10.3, fiber: 0.8, price: 15 },
  { name: '蓝莓', category: '水果', calories: 57, protein: 0.7, fat: 0.3, carbs: 14.5, fiber: 2.4, price: 40 },
  { name: '草莓', category: '水果', calories: 32, protein: 1.0, fat: 0.2, carbs: 7.1, fiber: 1.8, price: 30 },
  { name: '猕猴桃', category: '水果', calories: 61, protein: 1.1, fat: 0.5, carbs: 14.7, fiber: 2.6, price: 20 },
  { name: '西瓜', category: '水果', calories: 31, protein: 0.5, fat: 0.1, carbs: 6.8, fiber: 0.3, price: 4 },

  // === 调味料 ===
  { name: '植物油', category: '调味料', calories: 884, protein: 0, fat: 100, carbs: 0, fiber: 0, price: 15 },
  { name: '酱油', category: '调味料', calories: 50, protein: 5.0, fat: 0, carbs: 7.0, fiber: 0, price: 10 },
  { name: '醋', category: '调味料', calories: 30, protein: 0.4, fat: 0, carbs: 4.7, fiber: 0, price: 8 },
  { name: '盐', category: '调味料', calories: 0, protein: 0, fat: 0, carbs: 0, fiber: 0, price: 2 },
  { name: '白糖', category: '调味料', calories: 400, protein: 0, fat: 0, carbs: 99, fiber: 0, price: 8 },
  { name: '料酒', category: '调味料', calories: 80, protein: 0.5, fat: 0, carbs: 3.0, fiber: 0, price: 10 },
  { name: '姜', category: '调味料', calories: 41, protein: 1.3, fat: 0.6, carbs: 7.6, fiber: 1.4, price: 12 },
  { name: '大蒜', category: '调味料', calories: 126, protein: 4.5, fat: 0.2, carbs: 27.6, fiber: 0.8, price: 10 },
];

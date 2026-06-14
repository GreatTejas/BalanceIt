import { createContext, useContext, useState } from "react";

const AppContext = createContext(null);

const defaultNutrients = {
  calories: 0, protein: 0, carbohydrates: 0, fat: 0, saturatedFat: 0,
  totalSugar: 0, addedSugar: 0, fiber: 0,
  calcium: 0, iron: 0, magnesium: 0, potassium: 0, sodium: 0, zinc: 0, phosphorus: 0, iodine: 0,
  vitaminA: 0, vitaminB1: 0, vitaminB2: 0, vitaminB3: 0, vitaminB6: 0, vitaminB12: 0,
  vitaminC: 0, vitaminD: 0, vitaminE: 0, vitaminK: 0, folate: 0, waterContent: 0,
};

const FOOD_DB_INITIAL = [
  {
    id: 1, name: "Oatmeal", photo: "https://images.unsplash.com/photo-1614961233913-a5113a4a34ed?w=80&q=80",
    calories: 158, protein: 5.5, carbohydrates: 27, fat: 3.2, saturatedFat: 0.6,
    totalSugar: 0.5, addedSugar: 0, fiber: 4, calcium: 21, iron: 1.7, magnesium: 56,
    potassium: 163, sodium: 9, zinc: 1.5, phosphorus: 180, iodine: 0,
    vitaminA: 0, vitaminB1: 0.2, vitaminB2: 0.05, vitaminB3: 0.8, vitaminB6: 0.05, vitaminB12: 0,
    vitaminC: 0, vitaminD: 0, vitaminE: 0.2, vitaminK: 2, folate: 14, waterContent: 84,
  },
  {
    id: 2, name: "Grilled Chicken Breast", photo: "https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=80&q=80",
    calories: 165, protein: 31, carbohydrates: 0, fat: 3.6, saturatedFat: 1,
    totalSugar: 0, addedSugar: 0, fiber: 0, calcium: 15, iron: 1, magnesium: 29,
    potassium: 256, sodium: 74, zinc: 1, phosphorus: 220, iodine: 0,
    vitaminA: 9, vitaminB1: 0.07, vitaminB2: 0.11, vitaminB3: 13.7, vitaminB6: 0.9, vitaminB12: 0.3,
    vitaminC: 0, vitaminD: 5, vitaminE: 0.3, vitaminK: 0, folate: 4, waterContent: 120,
  },
  {
    id: 3, name: "Brown Rice", photo: "https://images.unsplash.com/photo-1516684732162-798a0062be99?w=80&q=80",
    calories: 216, protein: 4.5, carbohydrates: 45, fat: 1.8, saturatedFat: 0.4,
    totalSugar: 0.7, addedSugar: 0, fiber: 3.5, calcium: 20, iron: 1, magnesium: 84,
    potassium: 154, sodium: 10, zinc: 1.2, phosphorus: 162, iodine: 1,
    vitaminA: 0, vitaminB1: 0.19, vitaminB2: 0.03, vitaminB3: 3, vitaminB6: 0.28, vitaminB12: 0,
    vitaminC: 0, vitaminD: 0, vitaminE: 0.1, vitaminK: 1.2, folate: 8, waterContent: 95,
  },
  {
    id: 4, name: "Banana", photo: "https://images.unsplash.com/photo-1543218024-57a70143c369?w=80&q=80",
    calories: 89, protein: 1.1, carbohydrates: 23, fat: 0.3, saturatedFat: 0.1,
    totalSugar: 12, addedSugar: 0, fiber: 2.6, calcium: 5, iron: 0.3, magnesium: 27,
    potassium: 358, sodium: 1, zinc: 0.2, phosphorus: 22, iodine: 0,
    vitaminA: 3, vitaminB1: 0.03, vitaminB2: 0.07, vitaminB3: 0.7, vitaminB6: 0.37, vitaminB12: 0,
    vitaminC: 8.7, vitaminD: 0, vitaminE: 0.1, vitaminK: 0.5, folate: 20, waterContent: 88,
  },
  {
    id: 5, name: "Greek Yogurt", photo: "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=80&q=80",
    calories: 100, protein: 17, carbohydrates: 6, fat: 0.7, saturatedFat: 0.2,
    totalSugar: 4, addedSugar: 0, fiber: 0, calcium: 111, iron: 0.1, magnesium: 11,
    potassium: 141, sodium: 36, zinc: 0.5, phosphorus: 135, iodine: 28,
    vitaminA: 0, vitaminB1: 0.02, vitaminB2: 0.27, vitaminB3: 0.2, vitaminB6: 0.05, vitaminB12: 0.75,
    vitaminC: 0, vitaminD: 0, vitaminE: 0.01, vitaminK: 0, folate: 7, waterContent: 180,
  },
];

const INITIAL_LOG = [
  {
    id: 101, foodId: 1, foodName: "Oatmeal", photo: "https://images.unsplash.com/photo-1614961233913-a5113a4a34ed?w=80&q=80",
    amount: 1, unit: "bowl", timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    nutrients: { ...FOOD_DB_INITIAL[0], calories: 158 }
  },
  {
    id: 102, foodId: 2, foodName: "Grilled Chicken Breast", photo: "https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=80&q=80",
    amount: 1, unit: "serving", timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
    nutrients: { ...FOOD_DB_INITIAL[1], calories: 165 }
  },
  {
    id: 103, foodId: 4, foodName: "Banana", photo: "https://images.unsplash.com/photo-1543218024-57a70143c369?w=80&q=80",
    amount: 1, unit: "piece", timestamp: new Date(Date.now() - 3600000 * 7).toISOString(),
    nutrients: { ...FOOD_DB_INITIAL[3], calories: 89 }
  },
];

const WEEK_DATA = [
  { day: "Mon", calories: 1850 },
  { day: "Tue", calories: 2100 },
  { day: "Wed", calories: 1650 },
  { day: "Thu", calories: 2050 },
  { day: "Fri", calories: 1900 },
  { day: "Sat", calories: 2200 },
  { day: "Sun", calories: 1420 },
];

export function AppProvider({ children }) {
  const [user] = useState({
    name: "Arjun Sharma",
    age: 26,
    weight: 72,
    height: 178,
    gender: "Male",
    activityLevel: "Moderately Active",
    photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80",
    goals: {
      calories: 2200,
      water: 3.0,
      protein: 150,
      carbohydrates: 250,
      fat: 65,
      saturatedFat: 20,
      totalSugar: 50,
      addedSugar: 25,
      fiber: 30,
      calcium: 1000,
      iron: 18,
      magnesium: 400,
      potassium: 3500,
      sodium: 2300,
      zinc: 11,
      phosphorus: 700,
      iodine: 150,
      vitaminA: 900,
      vitaminB1: 1.2,
      vitaminB2: 1.3,
      vitaminB3: 16,
      vitaminB6: 1.7,
      vitaminB12: 2.4,
      vitaminC: 90,
      vitaminD: 600,
      vitaminE: 15,
      vitaminK: 120,
      folate: 400,
      waterContent: 500,
    },
  });

  const [foodLog, setFoodLog] = useState(INITIAL_LOG);
  const [foodDatabase, setFoodDatabase] = useState(FOOD_DB_INITIAL);
  const [waterIntake, setWaterIntake] = useState(1.4);

  const todayNutrients = foodLog.reduce((acc, item) => {
    Object.keys(defaultNutrients).forEach(key => {
      acc[key] = (acc[key] || 0) + (item.nutrients[key] || 0);
    });
    return acc;
  }, { ...defaultNutrients });

  const addFoodLog = (food, amount = 1, unit = "serving") => {
    const newEntry = {
      id: Date.now(),
      foodId: food.id,
      foodName: food.name,
      photo: food.photo,
      amount,
      unit,
      timestamp: new Date().toISOString(),
      nutrients: Object.keys(food).reduce((acc, key) => {
        if (key in defaultNutrients) acc[key] = (food[key] || 0) * amount;
        return acc;
      }, {}),
    };
    setFoodLog(prev => [newEntry, ...prev]);
  };

  const deleteFoodLog = (id) => setFoodLog(prev => prev.filter(e => e.id !== id));

  const addFoodItem = (item) => {
    setFoodDatabase(prev => [...prev, { ...item, id: Date.now() }]);
  };

  return (
    <AppContext.Provider value={{
      user, foodLog, foodDatabase, waterIntake, setWaterIntake,
      todayNutrients, addFoodLog, deleteFoodLog, addFoodItem, weekData: WEEK_DATA,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);

import type { Meal } from '@/lib/meals';

export interface FoodEntry {
  id: string;
  date: string; // YYYY-MM-DD
  name: string;
  proteinGrams: number;
  meal: Meal;
  quantity: number;
  foodTypeId: string | null;
}

interface FoodEntryRow {
  id: string;
  date: string;
  name: string;
  protein_grams: number;
  meal: Meal;
  quantity: number;
  food_type_id: string | null;
}

export function foodEntryDto(row: FoodEntryRow): FoodEntry {
  return {
    id: row.id,
    date: row.date,
    name: row.name,
    proteinGrams: row.protein_grams,
    meal: row.meal,
    quantity: row.quantity,
    foodTypeId: row.food_type_id,
  };
}

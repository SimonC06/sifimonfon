export interface FoodEntry {
  id: string;
  date: string; // YYYY-MM-DD
  name: string;
  proteinGrams: number;
}

interface FoodEntryRow {
  id: string;
  date: string;
  name: string;
  protein_grams: number;
}

export function foodEntryDto(row: FoodEntryRow): FoodEntry {
  return { id: row.id, date: row.date, name: row.name, proteinGrams: row.protein_grams };
}

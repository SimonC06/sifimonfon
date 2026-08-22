export interface FoodType {
  id: string;
  name: string;
  proteinGrams: number;
}

interface FoodTypeRow {
  id: string;
  name: string;
  protein_grams: number;
}

export function foodTypeDto(row: FoodTypeRow): FoodType {
  return { id: row.id, name: row.name, proteinGrams: row.protein_grams };
}

export interface WeightEntry {
  id: string;
  date: string; // YYYY-MM-DD
  weightKg: number;
}

interface WeightEntryRow {
  id: string;
  date: string;
  weight_kg: number;
}

export function weightEntryDto(row: WeightEntryRow): WeightEntry {
  return { id: row.id, date: row.date, weightKg: row.weight_kg };
}

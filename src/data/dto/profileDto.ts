export interface Profile {
  proteinPerKg: number;
}

interface ProfileRow {
  protein_per_kg: number;
}

export function profileDto(row: ProfileRow): Profile {
  return { proteinPerKg: row.protein_per_kg };
}

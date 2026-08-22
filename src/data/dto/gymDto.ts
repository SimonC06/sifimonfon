export interface Gym {
  id: string;
  name: string;
  city: string;
}

interface GymRow {
  id: string;
  name: string;
  city: string;
}

export function gymDto(row: GymRow): Gym {
  return { id: row.id, name: row.name, city: row.city };
}

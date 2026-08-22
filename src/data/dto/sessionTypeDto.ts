export interface SessionType {
  id: string;
  name: string;
  colorHex: string;
}

interface SessionTypeRow {
  id: string;
  name: string;
  color_hex: string;
}

export function sessionTypeDto(row: SessionTypeRow): SessionType {
  return { id: row.id, name: row.name, colorHex: row.color_hex };
}

import type { SessionColorKey } from '@/theme';

export interface SessionType {
  id: string;
  name: string;
  colorKey: SessionColorKey;
}

interface SessionTypeRow {
  id: string;
  name: string;
  color_key: SessionColorKey;
}

export function sessionTypeDto(row: SessionTypeRow): SessionType {
  return { id: row.id, name: row.name, colorKey: row.color_key };
}

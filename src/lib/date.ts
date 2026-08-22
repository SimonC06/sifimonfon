export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function fromDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(date: Date, days: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function addMonths(date: Date, months: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + months, 1);
}

/** Lundi de la semaine contenant `date`. */
export function startOfWeek(date: Date): Date {
  const weekday = (date.getDay() + 6) % 7; // 0 = lundi
  return addDays(date, -weekday);
}

/** Grille de jours (lundi -> dimanche) couvrant le mois, complétée par les jours des mois voisins. */
export function monthGridDays(monthAnchor: Date): Date[] {
  const firstOfMonth = new Date(monthAnchor.getFullYear(), monthAnchor.getMonth(), 1);
  const lastOfMonth = new Date(monthAnchor.getFullYear(), monthAnchor.getMonth() + 1, 0);

  const firstWeekday = (firstOfMonth.getDay() + 6) % 7; // 0 = lundi
  const lastWeekday = (lastOfMonth.getDay() + 6) % 7;

  const start = addDays(firstOfMonth, -firstWeekday);
  const end = addDays(lastOfMonth, 6 - lastWeekday);

  const days: Date[] = [];
  for (let d = start; d <= end; d = addDays(d, 1)) {
    days.push(d);
  }
  return days;
}

const WEEKDAY_LABELS_FR = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const MONTH_LABELS_FR = [
  'Janvier',
  'Février',
  'Mars',
  'Avril',
  'Mai',
  'Juin',
  'Juillet',
  'Août',
  'Septembre',
  'Octobre',
  'Novembre',
  'Décembre',
];
const WEEKDAY_FULL_FR = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

export function weekdayLabel(index: number): string {
  return WEEKDAY_LABELS_FR[index];
}

export function monthLabel(date: Date): string {
  return `${MONTH_LABELS_FR[date.getMonth()]} ${date.getFullYear()}`;
}

export function fullDateLabel(date: Date): string {
  const weekday = WEEKDAY_FULL_FR[(date.getDay() + 6) % 7];
  return `${weekday} ${date.getDate()} ${MONTH_LABELS_FR[date.getMonth()]}`;
}

export function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

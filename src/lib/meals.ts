export const MEALS = ['breakfast', 'lunch', 'snack', 'dinner'] as const;

export type Meal = (typeof MEALS)[number];

export const MEAL_LABELS: Record<Meal, string> = {
  breakfast: 'Petit-déj',
  lunch: 'Déjeuner',
  snack: 'Goûter',
  dinner: 'Dîner',
};

/** Libellés courts pour le sélecteur segmenté. */
export const MEAL_SHORT_LABELS: Record<Meal, string> = {
  breakfast: 'P-déj',
  lunch: 'Déj',
  snack: 'Goûter',
  dinner: 'Dîner',
};

export function guessMealForNow(now = new Date()): Meal {
  const h = now.getHours();
  if (h < 11) return 'breakfast';
  if (h < 15) return 'lunch';
  if (h < 18) return 'snack';
  return 'dinner';
}

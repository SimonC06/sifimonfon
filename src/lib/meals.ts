export const MEALS = ['breakfast', 'lunch', 'snack', 'dinner', 'extra'] as const;

export type Meal = (typeof MEALS)[number];

export const MEAL_LABELS: Record<Meal, string> = {
  breakfast: 'Petit-déj',
  lunch: 'Déjeuner',
  snack: 'Goûter',
  dinner: 'Dîner',
  extra: 'Encas',
};

/** Libellés courts pour le sélecteur segmenté (5 options sur une largeur d'écran limitée). */
export const MEAL_SHORT_LABELS: Record<Meal, string> = {
  breakfast: 'P-déj',
  lunch: 'Déj',
  snack: 'Goûter',
  dinner: 'Dîner',
  extra: 'Encas',
};

export function guessMealForNow(now = new Date()): Meal {
  const h = now.getHours();
  if (h < 11) return 'breakfast';
  if (h < 15) return 'lunch';
  if (h < 18) return 'snack';
  if (h < 21) return 'dinner';
  return 'extra';
}

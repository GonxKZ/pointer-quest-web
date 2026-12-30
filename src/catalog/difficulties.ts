/** From the easiest to the hardest. */
export const difficulties = [
  { id: 'beginner', name: { es: 'Principiante', en: 'Beginner' } },
  { id: 'intermediate', name: { es: 'Intermedio', en: 'Intermediate' } },
  { id: 'advanced', name: { es: 'Avanzado', en: 'Advanced' } },
  { id: 'expert', name: { es: 'Experto', en: 'Expert' } },
] as const;

export type Difficulty = (typeof difficulties)[number]['id'];

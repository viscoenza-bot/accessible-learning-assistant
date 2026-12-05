// Reading levels the student can choose: Easy, Normal, Advanced.
// Labels describe the writing, not the reader, because the users are adult college students.
// (ids: simple = very short sentences, plain = plain language, standard = academic English)
export const LEVELS = [
  { id: 'simple', name: 'Easy', example: 'Mitochondria make energy. It is called ATP.' },
  { id: 'plain', name: 'Normal', example: 'Mitochondria make energy for the cell, called ATP.' },
  { id: 'standard', name: 'Advanced', example: 'Mitochondria convert energy from food into ATP through cellular respiration.' },
];

export const DEFAULT_LEVEL = 'plain';
export const levelName = (id) => (LEVELS.find((l) => l.id === id) || LEVELS[1]).name;

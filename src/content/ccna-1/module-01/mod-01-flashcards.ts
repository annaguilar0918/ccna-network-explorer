export interface Flashcard {
  id: string;
  question: string;
  answer: string;
}

export const module01Flashcards: Flashcard[] = [
  {
    id: 'mc-1',
    question: 'What is the primary function of a Layer 2 switch?',
    answer: 'To forward frames within a single subnet based on MAC addresses.',
  },
  {
    id: 'mc-2',
    question: 'At which layer of the OSI model do routers operate?',
    answer: 'Layer 3 (Network Layer).',
  }
];
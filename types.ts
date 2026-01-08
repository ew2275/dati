
export interface Question {
  id: string;
  type: 'choice' | 'fill-blank';
  content: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface UserAnswer {
  questionId: string;
  selectedOption: string;
  isCorrect: boolean;
}

export enum AppState {
  WELCOME = 'WELCOME',
  PARSING = 'PARSING',
  QUIZ = 'QUIZ',
  RESULT = 'RESULT'
}

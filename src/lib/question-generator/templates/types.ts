import type { BankQuestion } from "../../../../content/quiz/question-bank"

export type QuestionTemplate = {
  topic: string
  difficulty: 1 | 2 | 3
  generate: () => BankQuestion
}

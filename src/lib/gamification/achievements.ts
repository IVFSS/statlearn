export interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  threshold: number
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first-lesson",
    name: "First Steps",
    description: "Complete your first lesson",
    icon: "🎓",
    threshold: 1,
  },
  {
    id: "streak-7",
    name: "Week Warrior",
    description: "Maintain a 7-day streak",
    icon: "🔥",
    threshold: 7,
  },
  {
    id: "streak-30",
    name: "Month Master",
    description: "Maintain a 30-day streak",
    icon: "🏆",
    threshold: 30,
  },
  {
    id: "quiz-perfect",
    name: "Quiz Ace",
    description: "Score 100% on any quiz",
    icon: "💯",
    threshold: 100,
  },
  {
    id: "correct-100",
    name: "Hundred Club",
    description: "Answer 100 questions correctly",
    icon: "🎯",
    threshold: 100,
  },
  {
    id: "visit-all",
    name: "Explorer",
    description: "Visit all 9 lectures",
    icon: "🧭",
    threshold: 9,
  },
]

export type ExerciseType =
  | "mcq"
  | "numerical"
  | "parameter-tune"
  | "formula-match"
  | "fill-procedure"
  | "chart-interpret";

export interface ExerciseDefinition {
  id: string;
  type: ExerciseType;
  questionText: string;
  topicTags: string[];
  difficulty: 1 | 2 | 3;
  timeEstimateSeconds: number;
  explanationCorrect: string;
  explanationIncorrect?: string;
  hints: ExerciseHint[];
  config: ExerciseConfig;
}

export type ExerciseConfig =
  | MCQConfig
  | NumericalConfig
  | ParameterTuneConfig
  | FormulaMatchConfig
  | FillProcedureConfig
  | ChartInterpretConfig;

export interface MCQConfig {
  options: string[];
  correctIndex: number;
  distractorExplanations?: string[];
}

export interface NumericalConfig {
  correctValue: number;
  tolerance: number;
  unit?: string;
  acceptableFormats?: string[];
}

export interface ParameterTuneConfig {
  parameters: TuneParameter[];
  targetDescription: string;
  validationExpression: string;
}

export interface TuneParameter {
  symbol: string;
  name: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
}

export interface FormulaMatchConfig {
  scenario: string;
  options: FormulaOption[];
  correctId: string;
}

export interface FormulaOption {
  id: string;
  latex: string;
  label: string;
}

export interface FillProcedureConfig {
  steps: ProcedureStep[];
}

export interface ProcedureStep {
  order: number;
  label: string;
  correctAnswer: string;
  acceptedAnswers?: string[];
}

export interface ChartInterpretConfig {
  chartType: string;
  chartConfig: Record<string, unknown>;
  question: string;
  correctAnswer: string;
}

export interface ExerciseHint {
  level: 1 | 2 | 3;
  text: string;
}

export interface ExerciseResult {
  exerciseId: string;
  attempt: number;
  correct: boolean;
  answerGiven?: string;
  xpEarned: number;
}
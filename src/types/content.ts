export interface LessonContent {
  slug: string;
  title: string;
  lectureNumber: string;
  unit: string;
  order: number;
  estimatedMinutes: number;
  sections: ContentSection[];
  formulas: FormulaReference[];
  prerequisiteKnowledge: string[];
  learningObjectives: string[];
}

export type ContentSection =
  | ProseSection
  | HeadingSection
  | DefinitionSection
  | FormulaSection
  | ChartSection
  | InteractiveSection
  | ExampleSection
  | TableSection
  | CalloutSection
  | ExerciseRefSection
  | MiniExerciseSection
  | FormulaPlaygroundSection;

interface SectionBase {
  children?: ContentSection[];
}

export interface ProseSection extends SectionBase {
  type: "prose";
  content: string;
}

export interface HeadingSection extends SectionBase {
  type: "heading";
  text: string;
  level: 2 | 3 | 4;
}

export interface DefinitionSection extends SectionBase {
  type: "definition";
  term: string;
  content: string;
  examples?: string[];
}

export interface FormulaSection extends SectionBase {
  type: "formula";
  asciimath: string;
  label: string;
  plainEnglish: string;
  variables: FormulaVariable[];
}

export interface FormulaVariable {
  symbol: string;
  name: string;
  description: string;
}

export interface ChartSection extends SectionBase {
  type: "chart";
  chartType: ChartType;
  config: Record<string, unknown>;
  caption: string;
  height?: number;
}

export type ChartType =
  | "distribution-curve"
  | "histogram"
  | "scatter-plot"
  | "box-plot"
  | "sampling-viz"
  | "anova-viz"
  | "contingency-chart";

export interface InteractiveSection extends SectionBase {
  type: "interactive";
  toolType: InteractiveToolType;
  config: Record<string, unknown>;
  caption: string;
}

export type InteractiveToolType =
  | "distribution-explorer"
  | "clt-demo"
  | "ci-simulator"
  | "hypothesis-test-viz"
  | "regression-playground"
  | "anova-simulator";

export interface ExampleSection extends SectionBase {
  type: "example";
  title: string;
  steps: ExampleStep[];
}

export interface ExampleStep {
  label: string;
  content: string;
  formula?: string;
}

export interface TableSection extends SectionBase {
  type: "table";
  title?: string;
  headers: string[];
  rows: string[][];
  caption?: string;
}

export interface CalloutSection extends SectionBase {
  type: "callout";
  variant: "info" | "warning" | "tip" | "remember" | "theorem";
  title?: string;
  content: string;
}

export interface ExerciseRefSection extends SectionBase {
  type: "exercise-ref";
  exerciseId: string;
  prompt: string;
}

export interface MiniExerciseSection extends SectionBase {
  type: "mini-exercise";
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  exerciseId: string;
}

export interface FormulaPlaygroundVariable {
  symbol: string;
  name: string;
  min: number;
  max: number;
  step: number;
  default: number;
}

export interface FormulaPlaygroundSection extends SectionBase {
  type: "formula-playground";
  template: string;
  variables: FormulaPlaygroundVariable[];
  label?: string;
}

export interface FormulaReference {
  asciimath: string;
  label: string;
  plainEnglish: string;
  variables: FormulaVariable[];
}
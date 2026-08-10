import type { QuestionTemplate } from "./types"

import {
  distributionTemplates,
  distributionHardTemplates,
  distributionCaseStudyTemplates,
  distributionFormulaMatchTemplates,
  distributionEquationTemplates,
  distributionMultiSelectTemplates,
  distributionTrueFalseTemplates,
} from "./distributions"

import {
  samplingTemplates,
  samplingHardTemplates,
  samplingCaseStudyTemplates,
  samplingFormulaMatchTemplates,
  samplingChartInterpretTemplates,
  samplingMultiSelectTemplates,
  samplingTrueFalseTemplates,
} from "./sampling"

import {
  ciTemplates,
  ciHardTemplates,
  ciCaseStudyTemplates,
  ciFormulaMatchTemplates,
  ciEquationTemplates,
  ciWorkShowingTemplates,
  ciChartInterpretTemplates,
  ciMultiSelectTemplates,
  ciTrueFalseTemplates,
} from "./confidence-intervals"

import {
  hypothesisTemplates,
  hypothesisHardTemplates,
  hypothesisCaseStudyTemplates,
  hypothesisFormulaMatchTemplates,
  hypothesisWorkShowingTemplates,
  hypothesisMultiSelectTemplates,
  hypothesisTrueFalseTemplates,
} from "./hypothesis-testing"

import {
  oneSampleTemplates,
  oneSampleHardTemplates,
  oneSampleExpansionTemplates,
  oneSampleEquationTemplates,
  oneSampleFormulaMatchTemplates,
  oneSampleMultiSelectTemplates,
  oneSampleTrueFalseTemplates,
  oneSampleChartInterpretTemplates,
} from "./one-sample-tests"

import {
  twoSampleTemplates,
  twoSampleHardTemplates,
  twoSampleCaseStudyTemplates,
  twoSampleFormulaMatchTemplates,
  twoSampleEquationTemplates,
  twoSampleWorkShowingTemplates,
  twoSampleMultiSelectTemplates,
  twoSampleTrueFalseTemplates,
  twoSampleChartInterpretTemplates,
} from "./two-sample-tests"

import {
  anovaTemplates,
  anovaHardTemplates,
  anovaCaseStudyTemplates,
  anovaEquationTemplates,
  anovaWorkShowingTemplates,
  anovaMultiSelectTemplates,
  anovaTrueFalseTemplates,
  anovaChartInterpretTemplates,
} from "./anova"

import {
  chiSquareTemplates,
  chiSquareEquationTemplates,
  chiSquareWorkShowingTemplates,
  chiSquareFormulaMatchTemplates,
  chiSquareMultiSelectTemplates,
  chiSquareTrueFalseTemplates,
  chiSquareChartInterpretTemplates,
} from "./chi-square"

import {
  nonParametricTemplates,
  nonParametricFormulaMatchTemplates,
  nonParametricEquationTemplates,
  nonParametricTrueFalseTemplates,
  nonParametricChartInterpretTemplates,
} from "./non-parametric"

import {
  regressionTemplates,
  regressionHardTemplates,
  regressionCaseStudyTemplates,
  regressionFormulaMatchTemplates,
  regressionEquationTemplates,
  regressionWorkShowingTemplates,
  regressionMultiSelectTemplates,
  regressionTrueFalseTemplates,
  regressionChartInterpretTemplates,
} from "./simple-regression"

export type { QuestionTemplate }

export const allTemplates: QuestionTemplate[] = [
  ...distributionTemplates,
  ...samplingTemplates,
  ...ciTemplates,
  ...hypothesisTemplates,
  ...oneSampleTemplates,
  ...twoSampleTemplates,
  ...anovaTemplates,
  ...chiSquareTemplates,
  ...nonParametricTemplates,
  ...regressionTemplates,
  ...distributionHardTemplates,
  ...samplingHardTemplates,
  ...ciHardTemplates,
  ...hypothesisHardTemplates,
  ...oneSampleHardTemplates,
  ...twoSampleHardTemplates,
  ...anovaHardTemplates,
  ...regressionHardTemplates,
  ...distributionCaseStudyTemplates,
  ...samplingCaseStudyTemplates,
  ...ciCaseStudyTemplates,
  ...hypothesisCaseStudyTemplates,
  ...twoSampleCaseStudyTemplates,
  ...anovaCaseStudyTemplates,
  ...regressionCaseStudyTemplates,
  ...distributionFormulaMatchTemplates,
  ...samplingFormulaMatchTemplates,
  ...ciFormulaMatchTemplates,
  ...hypothesisFormulaMatchTemplates,
  ...oneSampleFormulaMatchTemplates,
  ...twoSampleFormulaMatchTemplates,
  ...chiSquareFormulaMatchTemplates,
  ...nonParametricFormulaMatchTemplates,
  ...regressionFormulaMatchTemplates,
  ...distributionEquationTemplates,
  ...ciEquationTemplates,
  ...oneSampleEquationTemplates,
  ...twoSampleEquationTemplates,
  ...anovaEquationTemplates,
  ...chiSquareEquationTemplates,
  ...nonParametricEquationTemplates,
  ...regressionEquationTemplates,
  ...ciWorkShowingTemplates,
  ...hypothesisWorkShowingTemplates,
  ...twoSampleWorkShowingTemplates,
  ...anovaWorkShowingTemplates,
  ...chiSquareWorkShowingTemplates,
  ...regressionWorkShowingTemplates,
  ...distributionMultiSelectTemplates,
  ...samplingMultiSelectTemplates,
  ...ciMultiSelectTemplates,
  ...hypothesisMultiSelectTemplates,
  ...oneSampleMultiSelectTemplates,
  ...twoSampleMultiSelectTemplates,
  ...anovaMultiSelectTemplates,
  ...chiSquareMultiSelectTemplates,
  ...regressionMultiSelectTemplates,
  ...distributionTrueFalseTemplates,
  ...samplingTrueFalseTemplates,
  ...ciTrueFalseTemplates,
  ...hypothesisTrueFalseTemplates,
  ...oneSampleTrueFalseTemplates,
  ...twoSampleTrueFalseTemplates,
  ...anovaTrueFalseTemplates,
  ...chiSquareTrueFalseTemplates,
  ...nonParametricTrueFalseTemplates,
  ...regressionTrueFalseTemplates,
  ...samplingChartInterpretTemplates,
  ...ciChartInterpretTemplates,
  ...oneSampleChartInterpretTemplates,
  ...twoSampleChartInterpretTemplates,
  ...anovaChartInterpretTemplates,
  ...chiSquareChartInterpretTemplates,
  ...nonParametricChartInterpretTemplates,
  ...regressionChartInterpretTemplates,
  ...oneSampleExpansionTemplates,
]

export function getTemplatesForTopics(topics: string[]): QuestionTemplate[] {
  return allTemplates.filter((t) => topics.includes(t.topic))
}

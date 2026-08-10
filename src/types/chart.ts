export interface DistributionCurveConfig {
  distribution: "normal" | "t" | "chi-square" | "f" | "binomial" | "geometric";
  parameters: Record<string, number>;
  showCDF?: boolean;
  shadedRegions?: ShadedRegion[];
  showMean?: boolean;
  color?: string;
}

export interface ShadedRegion {
  type: "tail-left" | "tail-right" | "two-tail" | "between";
  values: [number, number?] | [number];
  color?: string;
  label?: string;
}

export interface HistogramConfig {
  data: number[];
  bins?: number;
  binWidth?: number;
  showDensity?: boolean;
  overlayDistribution?: DistributionCurveConfig;
  color?: string;
  xLabel?: string;
}

export interface ScatterPlotConfig {
  data: { x: number; y: number }[];
  showRegressionLine?: boolean;
  showResiduals?: boolean;
  regressionParams?: { slope: number; intercept: number; r2?: number };
  xLabel?: string;
  yLabel?: string;
}

export interface BoxPlotConfig {
  datasets: {
    label: string;
    data: number[];
    color?: string;
  }[];
  showOutliers?: boolean;
  orientation?: "vertical" | "horizontal";
}

export interface SamplingVizConfig {
  populationType: "uniform" | "normal" | "skewed" | "bimodal" | "custom";
  populationParams: Record<string, unknown>;
  sampleSize: number;
  numSamples: number;
  animationSpeed?: number;
  showPopulation?: boolean;
}

export interface AnovaVizConfig {
  groups: {
    label: string;
    data: number[];
    color?: string;
  }[];
  showFDistribution?: boolean;
  fStat?: number;
  criticalF?: number;
}

export interface ContingencyChartConfig {
  observed: number[][];
  rowLabels: string[];
  colLabels: string[];
  showExpected?: boolean;
}



export interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

// Recharts data format
export type ChartData = Record<string, string | number>;

export interface ChartConfig {
  title: string;
  type: 'Bar' | 'Line' | 'Pie' | 'Area' | 'Composed';
  data: ChartData[];
  keys: {
    xAxis?: string;
    yAxis?: string;
    data: string[];
    // For Pie chart
    name?: string;
    value?: string;
  };
  colors: string[];
}

export interface AnalysisResult {
  executiveSummary: string;
  charts: ChartConfig[];
}

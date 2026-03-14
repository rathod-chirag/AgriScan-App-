export interface DiagnosisResult {
  cropName: string;
  diagnosis: string;
  symptoms: string[];
  severity: 'Light' | 'Moderate' | 'Severe';
  recommendations: {
    organic: string[];
    chemical: string[];
    immediateSteps: string[];
  };
  confidence: number;
}

export interface AnalysisState {
  loading: boolean;
  error: string | null;
  result: DiagnosisResult | null;
}

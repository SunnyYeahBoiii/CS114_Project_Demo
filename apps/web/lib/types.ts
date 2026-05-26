export type AppState = "idle" | "selected" | "analyzing" | "result" | "error";

export type FruitStatus = "healthy" | "rotten";

export interface ClassificationResult {
  status: FruitStatus;
  confidence: number; // 0 to 100 percentage
  fruitName: string;
  condition: string;
  suggestion: string;
}

export type Action =
  | { type: "SELECT_FILE"; file: File; previewUrl: string }
  | { type: "VALIDATION_ERROR"; error: string }
  | { type: "PREDICT" }
  | { type: "SUCCESS"; result: ClassificationResult }
  | { type: "ERROR"; error: string }
  | { type: "RESET" }
  | { type: "RETRY" };

export interface State {
  appState: AppState;
  file: File | null;
  previewUrl: string | null;
  result: ClassificationResult | null;
  error: string | null;
}

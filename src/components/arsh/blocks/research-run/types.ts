export interface ResearchSource {
  id: string;
  title: string;
  domain: string;
  url: string;
  logo?: string;
  snippet?: string;
  date?: string;
}
export type ResearchEvent =
  | { type: "plan"; queries: string[] }
  | { type: "search"; query: string }
  | { type: "searched"; query: string; results: number }
  | { type: "source"; source: ResearchSource }
  | { type: "read"; id: string; progress: number }
  | { type: "text"; text: string }
  | { type: "followUps"; questions: string[] }
  | { type: "done"; tokens?: number };
export interface ResearchTurn { question: string; answer: string; sources: ResearchSource[] }
export interface ResearchRunProps {
  question?: string;
  autoStart?: boolean;
  onAsk?: (question: string, history: ResearchTurn[], signal: AbortSignal) => AsyncIterable<ResearchEvent>;
  suggestions?: string[];
  pace?: number;
  onComplete?: (turn: ResearchTurn) => void;
  title?: string;
  className?: string;
}

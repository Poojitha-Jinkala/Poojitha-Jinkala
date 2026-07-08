export interface Emotions {
  joy: number;
  anger: number;
  sadness: number;
  fear: number;
  surprise: number;
  trust: number;
  anticipation: number;
}

export interface ReviewAnalysis {
  text: string;
  sentiment: "positive" | "negative" | "neutral";
  score: number;
  emotions: Emotions;
  keyPhrases: string[];
  summary: string;
  category: string;
  actionItem: string;
}

export interface SentimentDistribution {
  positive: number;
  neutral: number;
  negative: number;
}

export interface SentimentReport {
  id: string;
  name: string;
  createdAt: string;
  overallSentiment: "positive" | "negative" | "neutral";
  averageSentimentScore: number;
  sentimentDistribution: SentimentDistribution;
  reviews: ReviewAnalysis[];
  overallSummary: string;
  keyStrengths: string[];
  keyWeaknesses: string[];
  actionableInsights: string[];
}

export interface ReportSummary {
  id: string;
  name: string;
  createdAt: string;
  reviewCount: number;
  overallSentiment: "positive" | "negative" | "neutral";
  overallSummary: string;
}

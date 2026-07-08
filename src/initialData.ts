import { SentimentReport } from "./types";

export const initialReport: SentimentReport = {
  id: "report_initial",
  name: "Wireless ANC Headphones Q4 Feedback",
  createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
  overallSentiment: "positive",
  averageSentimentScore: 0.54,
  sentimentDistribution: {
    positive: 60,
    neutral: 20,
    negative: 20,
  },
  reviews: [
    {
      text: "The noise cancellation is absolutely elite! I can barely hear the subway train while listening to my morning podcasts. Solid 10/10.",
      sentiment: "positive",
      score: 0.96,
      emotions: {
        joy: 0.95,
        trust: 0.9,
        anticipation: 0.7,
        surprise: 0.8,
        sadness: 0.05,
        fear: 0.02,
        anger: 0.01
      },
      keyPhrases: ["noise cancellation", "morning podcasts", "subway train"],
      summary: "Praise for exceptional ANC capabilities in loud environments.",
      category: "Hardware",
      actionItem: "Feature the high-performance ANC prominently in the main landing page and marketing videos."
    },
    {
      text: "Sound stage is quite wide and warm, but the companion application crashed twice when trying to adjust custom EQ presets on my phone.",
      sentiment: "neutral",
      score: 0.5,
      emotions: {
        joy: 0.6,
        trust: 0.5,
        anticipation: 0.6,
        surprise: 0.4,
        sadness: 0.3,
        fear: 0.1,
        anger: 0.3
      },
      keyPhrases: ["sound stage", "companion application", "EQ presets"],
      summary: "Mixed response regarding good audio warmth versus shaky app stability.",
      category: "Software",
      actionItem: "Release a hotfix patch specifically targeting EQ configuration screen crashes on Android."
    },
    {
      text: "The earcups are made of soft memory foam, meaning I can comfortably wear them for 6 hours straight without any headache or ears sweating.",
      sentiment: "positive",
      score: 0.92,
      emotions: {
        joy: 0.9,
        trust: 0.85,
        anticipation: 0.6,
        surprise: 0.3,
        sadness: 0.02,
        fear: 0.01,
        anger: 0.01
      },
      keyPhrases: ["memory foam", "comfortably wear", "6 hours straight"],
      summary: "Customer reports high comfort level during prolonged wearing sessions.",
      category: "Design",
      actionItem: "Incorporate long-wearing comfort testimonials in our digital display ad creatives."
    },
    {
      text: "Battery life did not hit the advertised 40 hours. I only got around 22 hours with ANC turned on. This feels highly misleading and annoying.",
      sentiment: "negative",
      score: 0.78,
      emotions: {
        joy: 0.1,
        trust: 0.2,
        anticipation: 0.3,
        surprise: 0.5,
        sadness: 0.6,
        fear: 0.1,
        anger: 0.8
      },
      keyPhrases: ["battery life", "advertised 40 hours", "highly misleading"],
      summary: "Disappointment regarding actual battery capacity under standard active noise cancelling.",
      category: "Battery",
      actionItem: "Update product copy or specifications footer to state 'Up to 24 hours with active ANC'."
    },
    {
      text: "I called customer service regarding a shipping delay and the agent was super rude, spoke over me, and hung up before solving my query.",
      sentiment: "negative",
      score: 0.92,
      emotions: {
        joy: 0.01,
        trust: 0.05,
        anticipation: 0.1,
        surprise: 0.7,
        sadness: 0.7,
        fear: 0.2,
        anger: 0.95
      },
      keyPhrases: ["customer service", "shipping delay", "super rude"],
      summary: "Severe frustration with poor agent behavior and incomplete resolution.",
      category: "Customer Service",
      actionItem: "Conduct agent coaching sessions and implement automated post-call satisfaction surveys."
    }
  ],
  overallSummary: "The Q4 Wireless ANC Headphones dataset exhibits strong customer enthusiasm surrounding physical engineering: active noise cancellation and comfort levels are rated outstanding. However, software stability issues in the mobile EQ control app, coupled with underperforming battery times and friction in telephone customer service channels, pose clear risks to retention.",
  keyStrengths: [
    "Highly comfortable earcups made of premium soft memory foam for long listening sessions.",
    "Outstanding Active Noise Cancellation performance (ANC) in public transit or loud urban environments."
  ],
  keyWeaknesses: [
    "Software application crashes during personalized EQ adjustment.",
    "Discrepancies in actual battery performance with ANC turned on versus the advertised 40-hour limit."
  ],
  actionableInsights: [
    "Prioritize Software team resources on fixing companion application crash loops on both OS builds.",
    "Amend marketing claims about maximum battery capacity to improve trust and manage client expectations.",
    "Refactor agent training guidelines for telephone support lines and initiate post-support ticket loops."
  ]
};

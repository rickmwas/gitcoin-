import type { AnalyzeGitHubContributionsOutput } from "@/ai/flows/analyze-github-contributions-flow";

export interface User {
  name: string;
  githubUsername: string;
  walletAddress: string;
  avatarUrl: string;
}

export interface Contribution {
  id: string;
  type: "repo";
  name: string;
  description: string;
  url: string;
  stars: number;
  forks: number;
  language: string;
  updatedAt: string;
}

export interface CareerDataPoint {
  date: string;
  impact: number;
  complexity: number;
}

export interface Nft {
  id: string;
  name: string;
  imageUrl: string;
  projectName: string;
}

export type AnalysisResult = AnalyzeGitHubContributionsOutput;

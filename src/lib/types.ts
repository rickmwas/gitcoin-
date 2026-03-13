import type { AnalyzeGitHubContributionsOutput } from "@/ai/flows/analyze-github-contributions-flow";

export interface User {
  name: string;
  githubUsername: string;
  walletAddress: string;
  avatarUrl: string;
}

// This represents a repository fetched from Firestore
export interface Repository {
  id: string; // The Firestore document ID, which will be the repo's GitHub ID as a string.
  githubId: number;
  name: string;
  owner: string;
  description: string | null;
  url: string;
  language: string | null;
  stars: number;
  forks: number;
  // AI Analysis fields
  skills?: string[];
  complexityScore?: number;
  impactScore?: number;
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

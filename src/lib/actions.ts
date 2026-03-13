"use server";

import { z } from "zod";
import {
  analyzeGitHubContributions,
  type AnalyzeGitHubContributionsOutput,
} from "@/ai/flows/analyze-github-contributions-flow";

const schema = z.object({
  repoId: z.string(),
  repoName: z.string(),
});

type State = {
  data: (AnalyzeGitHubContributionsOutput & { repoId: string }) | null;
  error: string | null;
  message?: string;
};

export async function analyzeRepositoryAction(
  prevState: State,
  formData: FormData
): Promise<State> {
  const validatedFields = schema.safeParse({
    repoId: formData.get("repoId"),
    repoName: formData.get("repoName"),
  });

  if (!validatedFields.success) {
    return {
      data: null,
      error: "Invalid repository data.",
    };
  }

  const { repoId, repoName } = validatedFields.data;

  // In a real app, you'd fetch this from GitHub API using a user token.
  // For this hackathon-friendly approach, we use mock content for the analysis
  // but associate the result with the real repository.
  const mockRepoData = {
    repoSummary: `This is a summary for the repo ${repoName}. It uses React, TypeScript, and Tailwind CSS to build a modern web application for decentralized identity. It includes features like wallet connections and smart contract interactions.`,
    keyFileContents: [
      {
        fileName: "package.json",
        content:
          '{ "name": "gitcoin-plus-plus", "dependencies": { "react": "^19.2.1", "next": "15.5.9", "viem": "latest", "wagmi": "latest" } }',
      },
      {
        fileName: "src/app/page.tsx",
        content:
          'import React from "react"; function App() { return <h1>Welcome to GitCoin++</h1>; }',
      },
      {
        fileName: "contracts/NFTBadge.sol",
        content:
          '// SPDX-License-Identifier: MIT\npragma solidity ^0.8.20;\n\nimport "@openzeppelin/contracts/token/ERC721/ERC721.sol";\n\ncontract NFTBadge is ERC721 {\n    constructor() ERC721("GitCoin++ Badge", "GCB") {}\n\n    function safeMint(address to, uint256 tokenId) public {\n        _safeMint(to, tokenId);\n    }\n}',
      },
    ],
    recentCommitMessages: [
      "feat: Implement wallet connection with RainbowKit",
      "fix: Correctly handle disconnect event",
      "refactor: Abstract away blockchain provider logic",
      "docs: Update README with setup instructions",
    ],
  };

  try {
    const analysis = await analyzeGitHubContributions(mockRepoData);
    // Return the analysis data along with the repoId so the client can update Firestore
    return { data: { ...analysis, repoId }, error: null, message: "Analysis successful!" };
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : "An unknown error occurred.";
    return { data: null, error: `Failed to analyze repository: ${errorMessage}` };
  }
}

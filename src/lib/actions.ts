"use server";

import { z } from "zod";
import {
  analyzeGitHubContributions,
  type AnalyzeGitHubContributionsOutput,
} from "@/ai/flows/analyze-github-contributions-flow";

const schema = z.object({
  repoName: z.string(),
});

type State = {
  data: AnalyzeGitHubContributionsOutput | null;
  error: string | null;
  message?: string;
};

export async function analyzeRepositoryAction(
  prevState: State,
  formData: FormData
): Promise<State> {
  const validatedFields = schema.safeParse({
    repoName: formData.get("repoName"),
  });

  if (!validatedFields.success) {
    return {
      data: null,
      error: "Invalid repository name.",
    };
  }

  const { repoName } = validatedFields.data;

  // In a real app, you'd fetch this from GitHub API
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
    return { data: analysis, error: null, message: "Analysis successful!" };
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : "An unknown error occurred.";
    return { data: null, error: `Failed to analyze repository: ${errorMessage}` };
  }
}

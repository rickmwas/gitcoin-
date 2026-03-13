"use server";

import { z } from "zod";
import { v4 as uuidv4 } from "uuid";
import {
  analyzeGitHubContributions,
  type AnalyzeGitHubContributionsOutput,
} from "@/ai/flows/analyze-github-contributions-flow";
import { generateNftImage } from "@/ai/flows/generate-nft-image-flow";
import type { NFTBadge } from "@/lib/types";

const analyzeSchema = z.object({
  repoId: z.string(),
  repoName: z.string(),
});

type AnalyzeState = {
  data: (AnalyzeGitHubContributionsOutput & { repoId: string, repoName: string }) | null;
  error: string | null;
  message?: string;
};

export async function analyzeRepositoryAction(
  prevState: AnalyzeState,
  formData: FormData
): Promise<AnalyzeState> {
  const validatedFields = analyzeSchema.safeParse({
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
    return { data: { ...analysis, repoId, repoName }, error: null, message: "Analysis successful!" };
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : "An unknown error occurred.";
    return { data: null, error: `Failed to analyze repository: ${errorMessage}` };
  }
}


const mintSchema = z.object({
  repoId: z.string(),
  repoName: z.string(),
  skills: z.preprocess((val) => {
    if (typeof val === 'string') {
      return val.split(',');
    }
    return val;
  }, z.array(z.string())),
  complexityScore: z.coerce.number(),
  impactScore: z.coerce.number(),
  trustScore: z.coerce.number(),
});

type MintState = {
  data: (Omit<NFTBadge, 'userId'>) | null;
  error: string | null;
  message?: string;
};

export async function mintNftAction(
  prevState: MintState,
  formData: FormData
): Promise<MintState> {
  const validatedFields = mintSchema.safeParse({
    repoId: formData.get('repoId'),
    repoName: formData.get('repoName'),
    skills: formData.get('skills'),
    complexityScore: formData.get('complexityScore'),
    impactScore: formData.get('impactScore'),
    trustScore: formData.get('trustScore'),
  });

  if (!validatedFields.success) {
    console.error('Mint NFT validation failed:', validatedFields.error);
    return {
      data: null,
      error: 'Invalid data for minting NFT.',
    };
  }

  const { repoName, skills, complexityScore, impactScore, trustScore, repoId } = validatedFields.data;

  try {
    const { imageUrl } = await generateNftImage({
      repoName,
      skills,
      complexityScore,
      impactScore,
    });

    if (!imageUrl) {
      throw new Error('Failed to generate NFT image.');
    }
    
    const newNft: Omit<NFTBadge, 'userId'> = {
        id: uuidv4(),
        contributionId: repoId,
        contractAddress: '0x123...abc', // Mock address
        tokenId: `GCB-${Math.floor(Math.random() * 10000)}`,
        metadataUri: 'ipfs://mock-uri',
        transactionHash: `0x${[...Array(64)].map(() => Math.floor(Math.random() * 16).toString(16)).join('')}`,
        mintedAt: new Date().toISOString(),
        projectName: repoName,
        skillsSnapshot: skills,
        impactScoreSnapshot: impactScore,
        trustScoreSnapshot: trustScore,
        githubRepoHashSnapshot: 'mock-hash',
        imageUrl,
    };
    
    return { data: newNft, error: null, message: "NFT Minted Successfully!" };

  } catch (e) {
    console.error('Mint NFT Action Error:', e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
    return { data: null, error: `Failed to mint NFT: ${errorMessage}` };
  }
}

import type { User, Contribution, CareerDataPoint, Nft } from "./types";

export const user: User = {
  name: "Alex 'Glitch' Virtanen",
  githubUsername: "alex-glitch",
  walletAddress: "0x1234...AbCd",
  avatarUrl: "https://picsum.photos/seed/user-avatar/100/100",
};

export const contributions: Contribution[] = [
  {
    id: "1",
    type: "repo",
    name: "decentralized-cloud-storage",
    description: "A peer-to-peer cloud storage solution using IPFS and blockchain for verification.",
    url: "https://github.com/alex-glitch/decentralized-cloud-storage",
    stars: 120,
    forks: 45,
    language: "Go",
    updatedAt: "2023-10-28",
  },
  {
    id: "2",
    type: "repo",
    name: "react-dapp-boilerplate",
    description: "A feature-rich boilerplate for building decentralized applications with React.",
    url: "https://github.com/alex-glitch/react-dapp-boilerplate",
    stars: 350,
    forks: 150,
    language: "TypeScript",
    updatedAt: "2023-09-15",
  },
  {
    id: "3",
    type: "repo",
    name: "zk-voting-system",
    description: "An anonymous voting system using zero-knowledge proofs on Ethereum.",
    url: "https://github.com/alex-glitch/zk-voting-system",
    stars: 88,
    forks: 22,
    language: "Solidity",
    updatedAt: "2023-08-01",
  },
];

export const careerData: CareerDataPoint[] = [
  { date: "Jan '23", impact: 30, complexity: 40 },
  { date: "Mar '23", impact: 45, complexity: 50 },
  { date: "May '23", impact: 60, complexity: 55 },
  { date: "Jul '23", impact: 58, complexity: 70 },
  { date: "Sep '23", impact: 75, complexity: 80 },
  { date: "Nov '23", impact: 85, complexity: 82 },
];

export const nfts: Nft[] = [
  {
    id: "nft-1",
    name: "DeCloud Contributor",
    imageUrl: "https://picsum.photos/seed/nft1/300/300",
    projectName: "decentralized-cloud-storage",
  },
  {
    id: "nft-2",
    name: "DApp Catalyst",
    imageUrl: "https://picsum.photos/seed/nft2/300/300",
    projectName: "react-dapp-boilerplate",
  },
];

export const overallTrustScore = 82;

export const skills: string[] = [
  "Go",
  "TypeScript",
  "React",
  "Next.js",
  "Solidity",
  "IPFS",
  "Zero-Knowledge Proofs",
  "GraphQL",
  "Docker",
  "Kubernetes",
];

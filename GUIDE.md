# GitCoin++ v2: Development and Future Vision Guide

This document provides instructions for running the GitCoin++ application and outlines a strategic roadmap for its evolution into a fully decentralized, multi-platform Proof-of-Contribution system.

---

## 1. Running the Application

### Prerequisites

- **Node.js**: Version 18.x or later.
- **npm**: Comes with Node.js.
- **Firebase Project**: The application is configured to use Firebase for authentication and as a database. Ensure you have a Firebase project and the correct configuration in `src/firebase/config.ts`.
- **Environment Variables**: Create a `.env` file in the project root and add your `GEMINI_API_KEY` for the AI flows to function correctly.

### Development Mode

To run the application locally for development, you need to start both the Next.js frontend and the Genkit AI server concurrently.

1.  **Install Dependencies**:
    Open a terminal in the project root and run:
    ```bash
    npm install
    ```

2.  **Start the Next.js Frontend**:
    In one terminal window, run:
    ```bash
    npm run dev
    ```
    This will start the Next.js development server, typically on `http://localhost:9002`.

3.  **Start the Genkit AI Server**:
    The AI flows for contribution analysis and image generation are served by Genkit. In a separate terminal window, run:
    ```bash
    npm run genkit:dev
    ```
    This starts the local Genkit server, making the AI capabilities available to your Next.js app.

### Production Mode

1.  **Build the Application**:
    To create a production-optimized build, run:
    ```bash
    npm run build
    ```

2.  **Start the Production Server**:
    To serve the built application, run:
    ```bash
    npm start
    ```

For a real-world deployment, you would use a platform like **Firebase App Hosting** (for which this project is already configured with `apphosting.yaml`) or Vercel, which automates the build and deployment process.

---

## 2. The Path to Full Decentralization

The current system uses a hybrid model: Firebase for user data and authentication, with Web3 for on-chain identity. The following steps outline how to transition to a fully decentralized architecture using IPFS and on-chain storage.

### Step 1: Migrate Core Data to IPFS

-   **Concept**: Shift from storing user profiles, repository analysis, and NFT metadata in Firestore to storing them as JSON files on the InterPlanetary File System (IPFS). This ensures data is content-addressed and censorship-resistant.
-   **Implementation**:
    1.  Integrate an IPFS client library (e.g., `kubo-rpc-client`) or use a pinning service API (e.g., Pinata, Infura).
    2.  When a user profile is created/updated or a repository is analyzed, serialize the data to a JSON object.
    3.  Pin this JSON object to IPFS to get a unique Content Identifier (CID). This CID is now the verifiable pointer to that data.

### Step 2: Anchor Data CIDs On-Chain

-   **Concept**: To make the data pointers immutable and globally discoverable, store the IPFS CIDs on a smart contract.
-   **Implementation**:
    1.  Develop a **Solidity smart contract** on a network like Polygon (e.g., `UserProfileRegistry.sol`).
    2.  The contract would feature a mapping like: `mapping(address => string) public userProfiles;` where the `address` is the user's wallet address and the `string` is the IPFS CID of their profile data.
    3.  Create an `updateProfile(string memory newIpfsCid)` function that allows a user (`msg.sender`) to update their own profile CID, creating a verifiable, on-chain history of their contributions.

### Step 3: Refactor the Application Logic

-   **Concept**: Modify the frontend and backend to read from and write to this new decentralized system.
-   **Implementation**:
    1.  **Reading Data**: The application would first query the `UserProfileRegistry` smart contract to get the user's latest IPFS CID. It would then fetch the corresponding JSON data from an IPFS gateway.
    2.  **Writing Data**: All data creation/update operations would involve pinning the new data to IPFS and then calling the smart contract to update the on-chain CID pointer.

---

## 3. Expanding Beyond Developers

To make GitCoin++ a universal "Proof-of-Contribution" platform, it must accommodate contributions from various creative and professional fields.

### Step 1: Integrate New Platforms

-   **Vision**: Aggregate contributions from platforms beyond code repositories.
-   **Implementation**:
    1.  **Identify Targets**: Platforms like **Behance/Dribbble** (for designers), **Medium/Substack** (for writers), and **Figma** (for UI/UX designers) are excellent candidates.
    2.  **Data Connectors**: For each platform, use their public API to fetch user profiles and contribution data (e.g., projects, articles, designs).
    3.  **Authentication**: Where possible, use OAuth to allow users to connect their accounts securely.

### Step 2: Develop Specialized AI Analysis Flows

-   **Concept**: The current AI analysis is code-centric. New, specialized AI flows must be created for each new domain to ensure meaningful analysis.
-   **Implementation**:
    -   **Design Analysis (Behance)**: Create a Genkit flow that analyzes design projects. The prompt would instruct the AI to identify skills ('Branding', 'UI/UX'), assess complexity ('Simple Logo' vs. 'Full App Redesign'), and gauge impact (based on views, likes, and project scope).
    -   **Writing Analysis (Medium)**: Develop a flow to analyze articles for topic expertise, writing quality, clarity, and engagement metrics.
    -   **Generic Data Model**: The core `Contribution` schema in `docs/backend.json` would need to be made more abstract to handle different types of contributions (e.g., an `artifactUrl` field instead of a `repoUrl`).

### Step 3: Evolve the Trust Score Algorithm

-   **Concept**: The Trust Score needs to be a holistic metric that can intelligently weigh contributions from different domains.
-   **Implementation**:
    -   Develop a more sophisticated weighting algorithm. For example, the algorithm could normalize scores based on the average engagement and complexity within each specific domain (e.g., design projects might have different impact scales than code repos).
    -   The goal is to produce a single, unified Trust Score that provides a credible, at-a-glance measure of a person's overall digital contributions, regardless of their field.

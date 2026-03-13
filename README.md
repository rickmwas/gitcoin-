# GitCoin++: A Decentralized Proof-of-Contribution CV

GitCoin++ is a forward-thinking application that redefines the professional resume for developers. It creates a decentralized, verifiable "Proof-of-Contribution" CV by linking your GitHub contributions to your on-chain identity. Using the power of generative AI, it analyzes your work to provide a dynamic and trustworthy representation of your skills and impact.

## Key Capabilities

### 1. Unified Digital Identity
- **GitHub & Wallet Login**: Authenticate using your GitHub account to access your code repositories and connect your Web3 wallet (e.g., MetaMask, OKX Wallet via WalletConnect) to establish your on-chain identity.
- **Central Dashboard**: A single, comprehensive view that displays your unified profile, including your GitHub handle, wallet address, and AI-generated reputation metrics.

### 2. AI-Powered Contribution Analysis
- **Automatic Repo Sync**: Upon login, the application automatically fetches your most recent public GitHub repositories.
- **On-Demand AI Insight**: For any repository, you can trigger a powerful AI analysis flow. This process evaluates the code to generate:
  - **Complexity Score (0-100)**: Quantifies the technical difficulty of the work.
  - **Impact Score (0-100)**: Measures the significance of your contributions to the project.
  - **Identified Skills**: A list of technical skills (e.g., React, Solidity, Python, etc.) demonstrated in the repository.
- **Dynamic Trust Score**: The results of the AI analysis are used to calculate a "Trust Score," a dynamic metric that reflects your reputation based on the quality and impact of your verified contributions.

### 3. Verifiable NFT Badges
- **AI-Generated Art**: Once a repository has been analyzed, you have the option to mint a unique NFT badge to commemorate your contribution. A generative AI flow creates a custom piece of abstract digital art for each badge, visually representing the project's essence and your role in it.
- **On-Chain Proof-of-Contribution**: The minted NFT is stored in your personal gallery on the dashboard. It contains a snapshot of the analysis (skills, scores) and serves as an immutable, on-chain record of your achievement that you can share and verify.

## Technology Stack

- **Frontend**: Next.js, React, TypeScript
- **UI/Styling**: ShadCN UI, Tailwind CSS
- **Backend & Database**: Firebase (Firestore)
- **Authentication**: Firebase Authentication (GitHub Provider)
- **Web3 Integration**: `wagmi` and `web3modal` for wallet connectivity via WalletConnect.
- **Generative AI**: Google's Genkit, utilizing Gemini for analysis and Imagen for NFT image generation.

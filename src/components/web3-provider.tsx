'use client';

import { createWeb3Modal } from '@web3modal/wagmi/react';
import { WagmiProvider, createConfig, http } from 'wagmi';
import { mainnet, sepolia } from 'wagmi/chains';
import { walletConnect, injected } from 'wagmi/connectors';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';

// 1. Get a project ID from https://cloud.walletconnect.com
const projectId = '126ac89aefa7999d3525cca13b7748d9';

// 2. Create wagmiConfig
const url = typeof window !== 'undefined' ? window.location.origin : 'https://web3modal.com';
const metadata = {
  name: 'GitCoin++',
  description: 'GitCoin++ Proof-of-Contribution CV system',
  url: url, // origin domain
  icons: ['https://avatars.githubusercontent.com/u/37784886']
};

const config = createConfig({
  chains: [mainnet, sepolia],
  transports: {
    [mainnet.id]: http(),
    [sepolia.id]: http(),
  },
  connectors: [
    walletConnect({ projectId, metadata, showQrModal: false }),
    injected({ shimDisconnect: true }),
  ],
});

// 3. Create modal
createWeb3Modal({
  wagmiConfig: config,
  projectId,
  enableAnalytics: true, // Optional - defaults to your Cloud configuration
  enableOnramp: true, // Optional - false as default
  // For a more native OKX integration, you could explore the OKX Connect SDK.
  // It provides a deeper integration with the OKX Wallet, potentially offering
  // a smoother user experience beyond what standard WalletConnect provides.
  // Docs: https://www.okx.com/web3/build/docs/sdks/connect/
});

const queryClient = new QueryClient();

export function Web3Provider({ children }: { children: ReactNode }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </WagmiProvider>
  );
}

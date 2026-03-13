'use client';

import { FirebaseClientProvider } from '@/firebase/client-provider';
import dynamic from 'next/dynamic';
import { type ReactNode } from 'react';

const Web3Provider = dynamic(
  () => import('@/components/web3-provider').then((mod) => mod.Web3Provider),
  { ssr: false }
);

export function AppProvider({ children }: { children: ReactNode }) {
  return (
    <FirebaseClientProvider>
      <Web3Provider>
        {children}
      </Web3Provider>
    </FirebaseClientProvider>
  );
}

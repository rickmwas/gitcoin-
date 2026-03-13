"use client";

import * as React from 'react';
import { Button } from "@/components/ui/button";
import { Github, Wallet, Check, LogOut } from "lucide-react";
import { useAuth, useUser, useFirestore } from "@/firebase";
import { GithubAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { useAccount, useConnect, useDisconnect, useEnsName } from "wagmi";
import { InjectedConnector } from "wagmi/connectors/injected";
import { doc, getDoc } from "firebase/firestore";
import { setDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";


export function ConnectButton() {
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { address, isConnected } = useAccount();
  const { data: ensName } = useEnsName({ address });
  const { connect } = useConnect({
    connector: new InjectedConnector(),
  });
  const { disconnect: disconnectWallet } = useDisconnect();

  const handleGithubLogin = async () => {
    const provider = new GithubAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const githubUser = result.user;
      const additionalUserInfo = result.additionalUserInfo;

      if (githubUser && githubUser.email) {
        const userRef = doc(firestore, "users", githubUser.uid);
        const userDoc = await getDoc(userRef);
        if (!userDoc.exists()) {
          setDocumentNonBlocking(userRef, {
            id: githubUser.uid,
            githubUsername: additionalUserInfo?.username || "N/A",
            email: githubUser.email,
            profileImageUrl: githubUser.photoURL || "",
            trustScore: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            walletAddress: "",
          }, { merge: true });
        }
      }
    } catch (error) {
      console.error("GitHub sign-in error", error);
    }
  };

  const handleWalletConnect = () => {
    if (!user) return;
    connect();
  };

  const handleLogout = async () => {
    await signOut(auth);
    if (isConnected) {
      disconnectWallet();
    }
  };

  React.useEffect(() => {
    if (isConnected && address && user) {
      const userRef = doc(firestore, "users", user.uid);
      getDoc(userRef).then(userDoc => {
        if (userDoc.exists() && userDoc.data().walletAddress !== address) {
            updateDocumentNonBlocking(userRef, { walletAddress: address, updatedAt: new Date().toISOString() });
        }
      })
    }
  }, [isConnected, address, user, firestore]);

  if (isUserLoading) {
    return <Button disabled>Loading...</Button>;
  }

  if (!user) {
    return (
      <Button onClick={handleGithubLogin} className="bg-gradient-to-r from-accent to-primary text-primary-foreground hover:opacity-90 transition-opacity">
        <Github className="mr-2 h-4 w-4" /> Connect GitHub
      </Button>
    );
  }

  if (!isConnected) {
    return (
      <Button onClick={handleWalletConnect} className="bg-gradient-to-r from-accent to-primary text-primary-foreground hover:opacity-90 transition-opacity">
        <Wallet className="mr-2 h-4 w-4" /> Connect Wallet
      </Button>
    );
  }
  
  return (
    <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-sm">
            <Check className="h-4 w-4 text-green-500" />
            <span className="font-mono">{ensName ? `${ensName} (${address?.slice(0, 6)}...${address?.slice(-4)})` : `${address?.slice(0, 6)}...${address?.slice(-4)}`}</span>
        </div>
        <Button variant="ghost" size="icon" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
        </Button>
    </div>
  );
}
    
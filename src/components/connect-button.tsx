"use client";

import * as React from 'react';
import { Button } from "@/components/ui/button";
import { Github, Wallet, Check, LogOut } from "lucide-react";
import { useAuth, useUser, useFirestore } from "@/firebase";
import { GithubAuthProvider, signInWithPopup, signOut, getAdditionalUserInfo, type UserCredential } from "firebase/auth";
import { useAccount, useDisconnect, useEnsName } from "wagmi";
import { doc, getDoc, collection } from "firebase/firestore";
import { setDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useToast } from '@/hooks/use-toast';
import { FirebaseError } from 'firebase/app';
import { useWeb3Modal } from '@web3modal/wagmi/react';


export function ConnectButton() {
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { address, isConnected } = useAccount();
  const { data: ensName } = useEnsName({ address });
  const { disconnect: disconnectWallet } = useDisconnect();
  const { toast } = useToast();
  const { open } = useWeb3Modal();

  const handleGithubLogin = async () => {
    const provider = new GithubAuthProvider();
    provider.addScope('repo');
    try {
      const result: UserCredential = await signInWithPopup(auth, provider);
      const githubUser = result.user;
      const additionalUserInfo = getAdditionalUserInfo(result);

      // Get GitHub access token
      const credential = GithubAuthProvider.credentialFromResult(result);
      const accessToken = credential?.accessToken;

      if (githubUser) {
        const userRef = doc(firestore, "users", githubUser.uid);
        const userDoc = await getDoc(userRef);
        if (!userDoc.exists()) {
          setDocumentNonBlocking(userRef, {
            id: githubUser.uid,
            githubUsername: additionalUserInfo?.username || "N/A",
            email: githubUser.email || "", // Store email if available, but don't require it
            profileImageUrl: githubUser.photoURL || "",
            trustScore: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            walletAddress: "",
          }, { merge: true });
        }

        // Fetch and store GitHub repositories
        if (accessToken) {
          const reposResponse = await fetch('https://api.github.com/user/repos?sort=pushed&per_page=20', {
            headers: {
              Authorization: `token ${accessToken}`,
            },
          });

          if (reposResponse.ok) {
            const repos = await reposResponse.json();
            const reposCollectionRef = collection(firestore, 'users', githubUser.uid, 'githubRepositories');
            
            for (const repo of repos) {
              const repoDocRef = doc(reposCollectionRef, String(repo.id));
              setDocumentNonBlocking(repoDocRef, {
                userId: githubUser.uid,
                githubId: repo.id,
                name: repo.name,
                owner: repo.owner.login,
                description: repo.description,
                url: repo.html_url,
                language: repo.language,
                stars: repo.stargazers_count,
                forks: repo.forks_count,
              }, { merge: true });
            }
          } else {
             console.error("Failed to fetch GitHub repositories:", await reposResponse.text());
             toast({
                variant: "destructive",
                title: "Could not fetch repositories",
                description: "There was a problem fetching your repositories from GitHub. Please try again.",
             });
          }
        } else {
            toast({
                variant: "destructive",
                title: "GitHub Token Missing",
                description: "Could not get the access token from GitHub to fetch repositories.",
            });
        }
      }
    } catch (error) {
       if (error instanceof FirebaseError && error.code === 'auth/popup-closed-by-user') {
        // This is not an actual error, but a user action. No toast needed.
        console.log("GitHub sign-in cancelled by user.");
        return;
      }
      
      console.error("GitHub sign-in error", error);
      let title = "An unknown error occurred.";
      let description = "Please try again later.";

      if (error instanceof FirebaseError) {
          if (error.code === 'auth/operation-not-allowed') {
              title = "GitHub Sign-In Not Enabled";
              description = "Please enable GitHub sign-in in your Firebase project's console.";
          } else {
              title = "Sign-In Failed";
              description = error.message;
          }
      }

      toast({
        variant: "destructive",
        title: title,
        description: description,
      });
    }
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
        const lowerCaseAddress = address.toLowerCase();
        if (userDoc.exists() && userDoc.data().walletAddress !== lowerCaseAddress) {
            updateDocumentNonBlocking(userRef, { walletAddress: lowerCaseAddress, updatedAt: new Date().toISOString() });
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
        <Button onClick={() => open()} className="bg-gradient-to-r from-accent to-primary text-primary-foreground hover:opacity-90 transition-opacity">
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

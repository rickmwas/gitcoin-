'use client';

import { useUser, useDoc, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { doc, collection } from "firebase/firestore";
import { UserProfileCard } from "@/components/user-profile-card";
import { TrustScoreGauge } from "@/components/trust-score-gauge";
import { SkillsCard } from "@/components/skills-card";
import { CareerGraph } from "@/components/career-graph";
import { ContributionsSection } from "@/components/contributions-section";
import { NftGallery } from "@/components/nft-gallery";
import { DashboardHeader } from "@/components/dashboard-header";
import { careerData } from "@/lib/data";
import { Skeleton } from "@/components/ui/skeleton";
import type { Repository, NFTBadge, Nft } from "@/lib/types";

export default function Home() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const userDocRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, "users", user.uid);
  }, [user, firestore]);

  const { data: userProfile, isLoading: isProfileLoading } = useDoc<{
    githubUsername: string;
    displayName: string;
    walletAddress: string;
    profileImageUrl: string;
    photoURL: string;
    trustScore: number;
  }>(userDocRef);

  // Fetch user repositories
  const reposCollectionRef = useMemoFirebase(() => {
      if (!user || !firestore) return null;
      return collection(firestore, "users", user.uid, "githubRepositories");
  }, [user, firestore]);
  const { data: repositories, isLoading: areReposLoading } = useCollection<Repository>(reposCollectionRef);

  // Fetch user NFT badges
  const nftBadgesCollectionRef = useMemoFirebase(() => {
      if (!user || !firestore) return null;
      return collection(firestore, "users", user.uid, "nftBadges");
  }, [user, firestore]);
  const { data: nftBadges, isLoading: areNftsLoading } = useCollection<NFTBadge>(nftBadgesCollectionRef);


  if (isUserLoading || (user && (isProfileLoading || areReposLoading || areNftsLoading))) {
    return <LoadingState />;
  }

  if (!user || !userProfile) {
    return <LoggedOutState />;
  }
  
  const displayUser = {
      name: userProfile.githubUsername || user.displayName || 'Anonymous',
      githubUsername: userProfile.githubUsername || 'N/A',
      walletAddress: userProfile.walletAddress ? `${userProfile.walletAddress.slice(0, 6)}...${userProfile.walletAddress.slice(-4)}` : 'Not connected',
      avatarUrl: userProfile.profileImageUrl || user.photoURL || "https://picsum.photos/seed/user-avatar/100/100"
  };

  // Process fetched data for child components
  const allSkills = repositories?.flatMap(repo => repo.skills || []) || [];
  const uniqueSkills = [...new Set(allSkills)];

  const repoTrustScore = repositories?.reduce((acc, repo) => {
    const complexity = repo.complexityScore || 0;
    const impact = repo.impactScore || 0;
    // Weighted average for each repo's contribution to trust
    return acc + (complexity * 0.5 + impact * 0.3);
  }, 0) || 0;

  const totalTrustScore = (userProfile.trustScore || 0) + repoTrustScore;
  
  const galleryNfts: Nft[] = nftBadges?.map(badge => ({
      id: badge.id,
      name: `NFT for ${badge.projectName}`,
      imageUrl: badge.imageUrl,
      projectName: badge.projectName,
  })) || [];

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <DashboardHeader />
      <main className="flex-1 p-4 md:p-8 lg:p-12">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <aside className="lg:col-span-4 xl:col-span-3 space-y-8">
              <UserProfileCard user={displayUser} />
              <TrustScoreGauge score={Math.min(100, Math.round(totalTrustScore))} />
              <SkillsCard skills={uniqueSkills} />
            </aside>

            <div className="lg:col-span-8 xl:col-span-9 space-y-8">
              <CareerGraph data={careerData} />
              <ContributionsSection repositories={repositories || []} />
              <NftGallery nfts={galleryNfts} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function LoadingState() {
  return (
     <div className="flex flex-col min-h-screen bg-background">
      <DashboardHeader />
      <main className="flex-1 p-4 md:p-8 lg:p-12">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
             <aside className="lg:col-span-4 xl:col-span-3 space-y-8">
                <Skeleton className="h-64 w-full" />
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-32 w-full" />
             </aside>
             <div className="lg:col-span-8 xl:col-span-9 space-y-8">
                <Skeleton className="h-80 w-full" />
                <Skeleton className="h-96 w-full" />
                <Skeleton className="h-64 w-full" />
             </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function LoggedOutState() {
    return (
        <div className="flex flex-col min-h-screen bg-background">
            <DashboardHeader />
            <main className="flex-1 flex items-center justify-center p-4 md:p-8 lg:p-12">
                <div className="text-center">
                    <h2 className="text-3xl font-bold font-headline mb-4">Welcome to GitCoin++</h2>
                    <p className="text-muted-foreground mb-8">Connect your GitHub and Wallet to get started.</p>
                </div>
            </main>
        </div>
    )
}

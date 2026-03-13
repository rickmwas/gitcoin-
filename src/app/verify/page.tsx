'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useFirestore } from "@/firebase";
import { collection, query, where, getDocs } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardHeader } from '@/components/dashboard-header';
import { UserProfileCard } from '@/components/user-profile-card';
import { TrustScoreGauge } from '@/components/trust-score-gauge';
import { SkillsCard } from '@/components/skills-card';
import { NftGallery } from '@/components/nft-gallery';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ServerCrash } from 'lucide-react';
import type { Repository, NFTBadge, Nft } from "@/lib/types";

type VerifiedData = {
    userProfile: any;
    repositories: Repository[];
    nftBadges: NFTBadge[];
};

function VerifyContent() {
    const [walletAddress, setWalletAddress] = useState('');
    const [verifiedData, setVerifiedData] = useState<VerifiedData | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const firestore = useFirestore();
    const searchParams = useSearchParams();

    const runVerification = async (addressToVerify: string) => {
        if (!addressToVerify || !firestore) {
            setError("Please enter a wallet address. Firestore might not be available.");
            return;
        }
        setIsLoading(true);
        setVerifiedData(null);
        setError(null);

        try {
            const usersRef = collection(firestore, 'users');
            const q = query(usersRef, where('walletAddress', '==', addressToVerify.toLowerCase()));
            const querySnapshot = await getDocs(q);

            if (querySnapshot.empty) {
                throw new Error("No user found with this wallet address. Note: you may need to create a Firestore index for this query.");
            }

            const userDoc = querySnapshot.docs[0];
            const userData = userDoc.data();
            const userId = userDoc.id;

            const reposRef = collection(firestore, 'users', userId, 'githubRepositories');
            const nftsRef = collection(firestore, 'users', userId, 'nftBadges');

            const [reposSnapshot, nftsSnapshot] = await Promise.all([
                getDocs(reposRef),
                getDocs(nftsRef)
            ]);

            const repositories = reposSnapshot.docs.map(d => ({ ...d.data(), id: d.id })) as Repository[];
            const nftBadges = nftsSnapshot.docs.map(d => ({ ...d.data(), id: d.id })) as NFTBadge[];
            
            setVerifiedData({
                userProfile: userData,
                repositories,
                nftBadges
            });

        } catch (err) {
            let message = err instanceof Error ? err.message : 'An unknown error occurred.';
            if (message.includes('firestore/failed-precondition')) {
                message = "Query failed. This likely means you need to create a composite index in your Firestore database. Please create an index on the 'users' collection for the 'walletAddress' field (ascending)."
            }
            setError(message);
        } finally {
            setIsLoading(false);
        }
    };
    
    useEffect(() => {
        const addressFromQuery = searchParams.get('walletAddress');
        if (addressFromQuery) {
            setWalletAddress(addressFromQuery);
            runVerification(addressFromQuery);
        }
    }, [searchParams, firestore]);

    const handleVerifyFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        runVerification(walletAddress);
    };

    const displayUser = verifiedData ? {
        name: verifiedData.userProfile.githubUsername,
        githubUsername: verifiedData.userProfile.githubUsername,
        walletAddress: verifiedData.userProfile.walletAddress,
        avatarUrl: verifiedData.userProfile.profileImageUrl || "https://picsum.photos/seed/user-avatar/100/100"
    } : null;

    const galleryNfts: Nft[] = verifiedData?.nftBadges?.map(badge => ({
        id: badge.id,
        name: `NFT for ${badge.projectName}`,
        imageUrl: badge.imageUrl,
        projectName: badge.projectName,
    })) || [];
    
    const allSkills = verifiedData?.repositories?.flatMap(repo => repo.skills || []) || [];
    const uniqueSkills = [...new Set(allSkills)];
    
    const totalTrustScore = (verifiedData?.userProfile.trustScore || 0) + (verifiedData?.repositories?.reduce((acc, repo) => {
        const complexity = repo.complexityScore || 0;
        const impact = repo.impactScore || 0;
        return acc + (complexity * 0.5 + impact * 0.3);
    }, 0) || 0);

    return (
        <div className="flex flex-col min-h-screen bg-background">
            <DashboardHeader />
            <main className="flex-1 p-4 md:p-8 lg:p-12">
                <div className="container mx-auto">
                    <Card className="max-w-2xl mx-auto mb-8">
                        <CardHeader>
                            <CardTitle className="font-headline">Verify Candidate Credentials</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleVerifyFormSubmit} className="flex items-center gap-2">
                                <Input
                                    type="text"
                                    placeholder="Enter candidate's wallet address"
                                    value={walletAddress}
                                    onChange={(e) => setWalletAddress(e.target.value)}
                                    className="flex-1"
                                />
                                <Button type="submit" disabled={isLoading}>
                                    {isLoading ? 'Verifying...' : 'Verify'}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    {isLoading && <LoadingState />}
                    {error && <ErrorState message={error} />}

                    {verifiedData && displayUser && (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                            <aside className="lg:col-span-4 xl:col-span-3 space-y-8">
                                <UserProfileCard user={displayUser} />
                                <TrustScoreGauge score={Math.min(100, Math.round(totalTrustScore))} />
                                <SkillsCard skills={uniqueSkills} />
                            </aside>

                            <div className="lg:col-span-8 xl:col-span-9 space-y-8">
                                <Card>
                                  <CardHeader>
                                    <CardTitle className="font-headline">Verified Contributions</CardTitle>
                                  </CardHeader>
                                  <CardContent className="space-y-4">
                                    {verifiedData.repositories.length > 0 ? verifiedData.repositories.map((repo) => (
                                      <div key={repo.id} className="border p-4 rounded-lg bg-card-foreground/5">
                                        <a href={repo.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                                          <h3 className="font-bold font-headline text-lg text-primary">{repo.name}</h3>
                                        </a>
                                        <p className="text-sm text-muted-foreground mt-1">{repo.description}</p>
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3 text-xs">
                                          {repo.skills && repo.skills.length > 0 && <p><span className="font-semibold">Skills:</span> {repo.skills.join(', ')}</p>}
                                          {repo.complexityScore && <p className="font-bold">Complexity: <span className="text-accent">{repo.complexityScore}</span></p>}
                                          {repo.impactScore && <p className="font-bold">Impact: <span className="text-accent">{repo.impactScore}</span></p>}
                                          {repo.contributionQuality && <p className="font-bold">Quality: <span className="text-accent capitalize">{repo.contributionQuality}</span></p>}
                                        </div>
                                      </div>
                                    )) : <p className="text-muted-foreground text-center py-4">No repositories found for this user.</p>}
                                  </CardContent>
                                </Card>
                                <NftGallery nfts={galleryNfts} />
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

export default function VerifyPage() {
    return (
        <Suspense fallback={<LoadingState />}>
            <VerifyContent />
        </Suspense>
    )
}

function LoadingState() {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
            <aside className="lg:col-span-4 xl:col-span-3 space-y-8">
                <Skeleton className="h-64 w-full" />
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-32 w-full" />
            </aside>
            <div className="lg:col-span-8 xl:col-span-9 space-y-8">
                <Skeleton className="h-96 w-full" />
                <Skeleton className="h-64 w-full" />
            </div>
        </div>
    );
}

function ErrorState({ message }: { message: string }) {
    return (
        <Alert variant="destructive" className="max-w-2xl mx-auto mt-8">
            <ServerCrash className="h-4 w-4" />
            <AlertTitle>Verification Failed</AlertTitle>
            <AlertDescription>{message}</AlertDescription>
        </Alert>
    );
}

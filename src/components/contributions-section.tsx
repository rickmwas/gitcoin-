"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useFormState, useFormStatus } from "react-dom";
import { useUser, useFirestore } from "@/firebase";
import { doc } from "firebase/firestore";
import { setDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Github, Star, GitFork, ArrowRight, Wand2, Loader2, ServerCrash, CheckCircle2 } from "lucide-react";
import type { Repository, AnalysisResult, NFTBadge } from "@/lib/types";
import { analyzeRepositoryAction, mintNftAction } from "@/lib/actions";

function AnalyzeSubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing...
        </>
      ) : (
        <>
          <Wand2 className="mr-2 h-4 w-4" /> Analyze Contribution
        </>
      )}
    </Button>
  );
}

function MintSubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full bg-gradient-to-r from-accent to-primary text-primary-foreground hover:opacity-90 transition-opacity">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Minting...
        </>
      ) : (
        'Mint Contribution NFT'
      )}
    </Button>
  );
}

interface ContributionsSectionProps {
  repositories: Repository[];
}

export function ContributionsSection({ repositories }: ContributionsSectionProps) {
  const [selectedRepo, setSelectedRepo] = useState<Repository | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const { user } = useUser();
  const firestore = useFirestore();

  const [analysisState, analysisFormAction] = useFormState(analyzeRepositoryAction, { data: null, error: null, message: "" });
  const [mintState, mintFormAction] = useFormState(mintNftAction, { data: null, error: null, message: "" });

  const handleAnalyzeClick = (repo: Repository) => {
    setSelectedRepo(repo);
    setIsDialogOpen(true);
  };
  
  // This effect runs when the analysis server action completes
  useEffect(() => {
    if (analysisState.data && user && firestore) {
      const { repoId, repoName, ...analysisData } = analysisState.data;
      const repoRef = doc(firestore, "users", user.uid, "githubRepositories", repoId);
      
      setDocumentNonBlocking(repoRef, {
        ...analysisData,
        updatedAt: new Date().toISOString(),
      }, { merge: true });
    }
  }, [analysisState.data, user, firestore]);
  
  // This effect runs when the MINTING action completes
  useEffect(() => {
    if (mintState.data && user && firestore) {
      const { id, ...nftData } = mintState.data;
      const nftRef = doc(firestore, "users", user.uid, "nftBadges", id);
      
      setDocumentNonBlocking(nftRef, {
        ...nftData,
        userId: user.uid,
      }, { merge: false });
    }
  }, [mintState.data, user, firestore]);

  const calculateTrustScore = (analysis: AnalysisResult) => {
    const score = (analysis.complexityScore * 0.5 + analysis.impactScore * 0.3) / 0.8;
    return Math.round(score);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Verifiable Contributions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {repositories.map((repo) => (
          <div key={repo.id} className="border p-4 rounded-lg bg-card-foreground/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex-1">
              <a href={repo.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                <h3 className="font-bold font-headline text-lg text-primary">{repo.name}</h3>
              </a>
              <p className="text-sm text-muted-foreground mt-1">{repo.description}</p>
              <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                {repo.language && <div className="flex items-center gap-1"><Badge variant="outline">{repo.language}</Badge></div>}
                <div className="flex items-center gap-1"><Star className="h-3 w-3" /> {repo.stars}</div>
                <div className="flex items-center gap-1"><GitFork className="h-3 w-3" /> {repo.forks}</div>
              </div>
            </div>
            {repo.complexityScore !== undefined ? (
                 <div className="text-center">
                    <p className="text-sm font-bold text-primary">Analyzed</p>
                    <CheckCircle2 className="h-6 w-6 mx-auto text-green-500" />
                 </div>
            ) : (
                <Button variant="outline" size="sm" onClick={() => handleAnalyzeClick(repo)}>
                  Analyze <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
            )}
          </div>
        ))}
        {repositories.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <p>No repositories found.</p>
            <p className="text-sm">Your public repositories will appear here after you connect GitHub.</p>
          </div>
        )}
      </CardContent>
        {selectedRepo && (
            <Dialog open={isDialogOpen} onOpenChange={(isOpen) => {
              setIsDialogOpen(isOpen);
              // Reset form state when dialog is closed to allow re-analysis
              if (!isOpen && (analysisState.data || analysisState.error || mintState.data || mintState.error)) {
                  window.location.reload(); 
              }
            }}>
                <DialogContent className="sm:max-w-[625px]">
                    <DialogHeader>
                        <DialogTitle className="font-headline text-2xl">Contribution Analysis & Minting</DialogTitle>
                        <DialogDescription>
                            AI-powered insights for <span className="font-bold text-primary">{selectedRepo.name}</span>.
                        </DialogDescription>
                    </DialogHeader>

                    {!analysisState.data && !analysisState.error && (
                         <form action={analysisFormAction}>
                            <input type="hidden" name="repoId" value={selectedRepo.id} />
                            <input type="hidden" name="repoName" value={selectedRepo.name} />
                            <div className="text-center p-8">
                               <p className="mb-4">Ready to analyze this repository to generate skill and impact scores.</p>
                               <AnalyzeSubmitButton />
                            </div>
                        </form>
                    )}

                    {analysisState.error && (
                        <div className="text-center p-8 text-destructive">
                            <ServerCrash className="mx-auto h-12 w-12 mb-4" />
                            <h3 className="font-bold mb-2">Analysis Failed</h3>
                            <p className="text-sm">{analysisState.error}</p>
                        </div>
                    )}
                    
                    {analysisState.data && !mintState.data && !mintState.error &&(
                        <div className="space-y-6 pt-4">
                            <div>
                                <h4 className="font-semibold font-headline mb-2">Identified Skills</h4>
                                <div className="flex flex-wrap gap-2">
                                    {analysisState.data.skills.map(skill => <Badge key={skill}>{skill}</Badge>)}
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                                <div className="p-4 rounded-lg bg-muted">
                                    <p className="text-sm text-muted-foreground">Complexity</p>
                                    <p className="text-3xl font-bold font-headline text-accent">{analysisState.data.complexityScore}</p>
                                </div>
                                <div className="p-4 rounded-lg bg-muted">
                                    <p className="text-sm text-muted-foreground">Impact</p>
                                    <p className="text-3xl font-bold font-headline text-accent">{analysisState.data.impactScore}</p>
                                </div>
                                <div className="p-4 rounded-lg bg-primary/20 border border-primary">
                                    <p className="text-sm text-primary/80">Trust Score</p>
                                    <p className="text-3xl font-bold font-headline text-primary">{calculateTrustScore(analysisState.data)}</p>
                                </div>
                            </div>
                            <DialogFooter>
                                <form action={mintFormAction} className="w-full">
                                    <input type="hidden" name="repoId" value={analysisState.data.repoId} />
                                    <input type="hidden" name="repoName" value={analysisState.data.repoName} />
                                    <input type="hidden" name="skills" value={analysisState.data.skills.join(',')} />
                                    <input type="hidden" name="complexityScore" value={analysisState.data.complexityScore} />
                                    <input type="hidden" name="impactScore" value={analysisState.data.impactScore} />
                                    <input type="hidden" name="trustScore" value={calculateTrustScore(analysisState.data)} />
                                    <MintSubmitButton />
                                </form>
                            </DialogFooter>
                        </div>
                    )}
                    
                    {mintState.error && (
                        <div className="text-center p-8 text-destructive">
                            <ServerCrash className="mx-auto h-12 w-12 mb-4" />
                            <h3 className="font-bold mb-2">Minting Failed</h3>
                            <p className="text-sm">{mintState.error}</p>
                        </div>
                    )}
                    
                    {mintState.data && (
                        <div className="text-center p-8">
                            <CheckCircle2 className="mx-auto h-12 w-12 mb-4 text-green-500" />
                            <h3 className="font-bold mb-2">NFT Minted!</h3>
                            <p className="text-sm mb-4">Your contribution badge has been created.</p>
                            <div className="flex justify-center">
                              <Image
                                  src={mintState.data.imageUrl}
                                  alt="Generated NFT"
                                  width={200}
                                  height={200}
                                  className="rounded-lg border bg-muted"
                                  data-ai-hint="abstract art"
                              />
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        )}
    </Card>
  );
}

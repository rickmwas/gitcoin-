"use client";

import { useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Github, Star, GitFork, ArrowRight, Wand2, Loader2, ServerCrash } from "lucide-react";
import type { Contribution, AnalysisResult } from "@/lib/types";
import { analyzeRepositoryAction } from "@/lib/actions";

interface ContributionsSectionProps {
  initialContributions: Contribution[];
}

function SubmitButton() {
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

export function ContributionsSection({ initialContributions }: ContributionsSectionProps) {
  const [contributions] = useState<Contribution[]>(initialContributions);
  const [selectedContribution, setSelectedContribution] = useState<Contribution | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const initialState = { data: null, error: null };
  const [state, formAction] = useFormState(analyzeRepositoryAction, initialState);

  const handleAnalyzeClick = (contribution: Contribution) => {
    setSelectedContribution(contribution);
    setIsDialogOpen(true);
    // Reset form state if dialog is reopened for a new analysis
    if (state.data || state.error) {
        // This is a bit of a hack, ideally use a key on the form or a reset function
        window.location.reload(); 
    }
  };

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
        {contributions.map((contribution) => (
          <div key={contribution.id} className="border p-4 rounded-lg bg-card-foreground/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex-1">
              <a href={contribution.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                <h3 className="font-bold font-headline text-lg text-primary">{contribution.name}</h3>
              </a>
              <p className="text-sm text-muted-foreground mt-1">{contribution.description}</p>
              <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                <div className="flex items-center gap-1"><Badge variant="outline">{contribution.language}</Badge></div>
                <div className="flex items-center gap-1"><Star className="h-3 w-3" /> {contribution.stars}</div>
                <div className="flex items-center gap-1"><GitFork className="h-3 w-3" /> {contribution.forks}</div>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => handleAnalyzeClick(contribution)}>
              Analyze <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        ))}
      </CardContent>
        {selectedContribution && (
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="sm:max-w-[625px]">
                    <DialogHeader>
                        <DialogTitle className="font-headline text-2xl">Contribution Analysis</DialogTitle>
                        <DialogDescription>
                            AI-powered insights for <span className="font-bold text-primary">{selectedContribution.name}</span>.
                        </DialogDescription>
                    </DialogHeader>
                    
                    {!state.data && !state.error && (
                         <form action={formAction}>
                            <input type="hidden" name="repoName" value={selectedContribution.name} />
                            <div className="text-center p-8">
                               <p className="mb-4">Ready to analyze this repository to generate skill and impact scores.</p>
                               <SubmitButton />
                            </div>
                        </form>
                    )}

                    {state.error && (
                        <div className="text-center p-8 text-destructive">
                            <ServerCrash className="mx-auto h-12 w-12 mb-4" />
                            <h3 className="font-bold mb-2">Analysis Failed</h3>
                            <p className="text-sm">{state.error}</p>
                        </div>
                    )}
                    
                    {state.data && (
                        <div className="space-y-6 pt-4">
                            <div>
                                <h4 className="font-semibold font-headline mb-2">Identified Skills</h4>
                                <div className="flex flex-wrap gap-2">
                                    {state.data.skills.map(skill => <Badge key={skill}>{skill}</Badge>)}
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                                <div className="p-4 rounded-lg bg-muted">
                                    <p className="text-sm text-muted-foreground">Complexity</p>
                                    <p className="text-3xl font-bold font-headline text-accent">{state.data.complexityScore}</p>
                                </div>
                                <div className="p-4 rounded-lg bg-muted">
                                    <p className="text-sm text-muted-foreground">Impact</p>
                                    <p className="text-3xl font-bold font-headline text-accent">{state.data.impactScore}</p>
                                </div>
                                <div className="p-4 rounded-lg bg-primary/20 border border-primary">
                                    <p className="text-sm text-primary/80">Trust Score</p>
                                    <p className="text-3xl font-bold font-headline text-primary">{calculateTrustScore(state.data)}</p>
                                </div>
                            </div>
                            <DialogFooter>
                                <Button className="w-full bg-gradient-to-r from-accent to-primary text-primary-foreground hover:opacity-90 transition-opacity">Mint Contribution NFT</Button>
                            </DialogFooter>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        )}
    </Card>
  );
}

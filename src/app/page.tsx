import {
  user,
  contributions,
  careerData,
  nfts,
  overallTrustScore,
  skills,
} from "@/lib/data";
import { UserProfileCard } from "@/components/user-profile-card";
import { TrustScoreGauge } from "@/components/trust-score-gauge";
import { SkillsCard } from "@/components/skills-card";
import { CareerGraph } from "@/components/career-graph";
import { ContributionsSection } from "@/components/contributions-section";
import { NftGallery } from "@/components/nft-gallery";
import { DashboardHeader } from "@/components/dashboard-header";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <DashboardHeader />
      <main className="flex-1 p-4 md:p-8 lg:p-12">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <aside className="lg:col-span-4 xl:col-span-3 space-y-8">
              <UserProfileCard user={user} />
              <TrustScoreGauge score={overallTrustScore} />
              <SkillsCard skills={skills} />
            </aside>

            <div className="lg:col-span-8 xl:col-span-9 space-y-8">
              <CareerGraph data={careerData} />
              <ContributionsSection initialContributions={contributions} />
              <NftGallery nfts={nfts} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

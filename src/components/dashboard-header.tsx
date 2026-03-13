import { GitcoinLogo } from "@/components/icons";
import { ConnectButton } from "@/components/connect-button";

export function DashboardHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="mr-4 flex items-center">
          <GitcoinLogo className="h-8 w-8 mr-2" />
          <h1 className="text-xl font-bold font-headline tracking-tight">
            GitCoin++
          </h1>
        </div>
        <div className="flex flex-1 items-center justify-end space-x-4">
          <ConnectButton />
        </div>
      </div>
    </header>
  );
}

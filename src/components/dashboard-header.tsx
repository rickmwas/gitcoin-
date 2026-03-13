import Link from "next/link";
import { GitcoinLogo } from "@/components/icons";
import { ConnectButton } from "@/components/connect-button";
import { Button } from "./ui/button";

export function DashboardHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="mr-auto flex items-center">
          <Link href="/" className="flex items-center gap-2 mr-6">
            <GitcoinLogo className="h-8 w-8" />
            <h1 className="text-xl font-bold font-headline tracking-tight">
              GitCoin++
            </h1>
          </Link>
        </div>
        <nav className="flex flex-1 items-center justify-end space-x-2 sm:space-x-4">
          <Button asChild variant="ghost">
            <Link href="/verify">Verify Candidate</Link>
          </Button>
          <ConnectButton />
        </nav>
      </div>
    </header>
  );
}

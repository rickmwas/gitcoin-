import Image from "next/image";
import type { User } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Github, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

interface UserProfileCardProps {
  user: User;
  className?: string;
}

export function UserProfileCard({ user, className }: UserProfileCardProps) {
  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardContent className="p-6 text-center">
        <div className="flex justify-center">
          <Image
            src={user.avatarUrl}
            alt={user.name}
            width={80}
            height={80}
            className="rounded-full border-2 border-primary"
            data-ai-hint="user avatar"
          />
        </div>
        <h2 className="mt-4 text-2xl font-bold font-headline">{user.name}</h2>
        <div className="mt-2 space-y-2 text-sm text-muted-foreground">
          <div className="flex items-center justify-center gap-2">
            <Github className="h-4 w-4" />
            <span>{user.githubUsername}</span>
          </div>
          <div className="flex items-center justify-center gap-2 font-code">
            <Wallet className="h-4 w-4" />
            <span>{user.walletAddress}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

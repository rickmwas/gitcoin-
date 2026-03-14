import Image from "next/image";
import { useState, useEffect } from "react";
import QRCode from "react-qr-code";
import type { User } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Github, Wallet, Copy, QrCode } from "lucide-react";
import { cn } from "@/lib/utils";

interface UserProfileCardProps {
  user: User;
  className?: string;
}

export function UserProfileCard({ user, className }: UserProfileCardProps) {
  const [isQrDialogOpen, setIsQrDialogOpen] = useState(false);
  const [verificationUrl, setVerificationUrl] = useState('');
  const { toast } = useToast();

  const displayAddress = user.walletAddress ? `${user.walletAddress.slice(0, 6)}...${user.walletAddress.slice(-4)}` : 'Not connected';
  
  const copyToClipboard = () => {
    if (user.walletAddress && user.walletAddress !== 'Not connected') {
      navigator.clipboard.writeText(user.walletAddress);
      toast({
        title: "Copied!",
        description: "Wallet address copied to clipboard.",
      });
    }
  };
  
  useEffect(() => {
    // Only generate the URL when the dialog is opened on the client-side
    if (isQrDialogOpen && user.walletAddress) {
      setVerificationUrl(`${window.location.origin}/verify?walletAddress=${user.walletAddress}`);
    }
  }, [isQrDialogOpen, user.walletAddress]);

  return (
    <>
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
              <span>{displayAddress}</span>
              {user.walletAddress && user.walletAddress !== 'Not connected' && (
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={copyToClipboard}>
                    <Copy className="h-3 w-3" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setIsQrDialogOpen(true)}>
                    <QrCode className="h-3 w-3" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Dialog open={isQrDialogOpen} onOpenChange={setIsQrDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-headline">Share Proof of Work</DialogTitle>
            <DialogDescription>
              Scan this QR code to view this user's verified contributions.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center justify-center p-4 bg-white rounded-lg">
            {verificationUrl && <QRCode value={verificationUrl} size={256} />}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

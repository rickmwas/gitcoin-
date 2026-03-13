import Image from "next/image";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import type { Nft } from "@/lib/types";

interface NftGalleryProps {
  nfts: Nft[];
}

export function NftGallery({ nfts }: NftGalleryProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">NFT Badge Gallery</CardTitle>
      </CardHeader>
      <CardContent>
        {nfts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {nfts.map((nft) => (
              <div key={nft.id} className="group relative overflow-hidden rounded-lg">
                <Image
                  src={nft.imageUrl}
                  alt={nft.name}
                  width={200}
                  height={200}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  data-ai-hint="abstract art"
                />
                <div className="absolute inset-0 bg-black/60 flex items-end p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <p className="text-white text-xs font-bold">{nft.name}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <p>No NFT badges minted yet.</p>
            <p className="text-sm">Analyze a contribution to mint your first badge!</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

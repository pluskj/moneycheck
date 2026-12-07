"use client";

export function AdSlot({ slotName, className = "" }: { slotName: string; className?: string }) {
  const adsenseId =
    process.env.NEXT_PUBLIC_ADSENSE_ID || "ca-pub-5710532873615835";

  return (
    <div className={`my-6 overflow-hidden text-center ${className}`}>
      <ins
        className="adsbygoogle block"
        data-ad-client={adsenseId}
        data-ad-slot={slotName}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}

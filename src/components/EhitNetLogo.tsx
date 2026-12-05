import React from "react";
import Image from "next/image";

type LogoVariant = "lockup" | "app" | "profile" | "alt" | "icon";

const VARIANT_SRC: Record<LogoVariant, string> = {
  lockup: "/images/branding/ehitnet-lockup-icon.png",
  app: "/images/branding/ehitnet-app-logo.png",
  profile: "/images/branding/ehitnet-profile-logo.png",
  alt: "/images/branding/ehitnet-alt-icon.png",
  icon: "/images/branding/ehitnet-icon.png",
};

export default function EhitNetLogo({
  className = "w-10 h-10",
  variant = "lockup",
  showWordmark = false,
}: {
  className?: string;
  variant?: LogoVariant;
  showWordmark?: boolean;
}) {
  if (showWordmark) {
    return (
      <div className="inline-flex items-center gap-3 select-none">
        <span className={`relative inline-flex shrink-0 ${className}`}>
          <Image
            src="/images/branding/ehitnet-lockup-icon.png"
            alt="EhitNet Sister Network"
            fill
            sizes="64px"
            className="object-contain"
            priority
          />
        </span>
        <div className="flex flex-col leading-none">
          <span className="text-xl font-bold tracking-tight">
            <span className="text-[#35262C]">Ehit</span>
            <span className="text-[#A85772]">Net</span>
          </span>
          <span className="text-[11px] font-medium text-[#6D4C57] mt-1 tracking-wide">
            እህትNet
          </span>
        </div>
      </div>
    );
  }

  return (
    <span className={`relative inline-flex shrink-0 overflow-hidden ${className}`}>
      <Image
        src={VARIANT_SRC[variant]}
        alt="EhitNet Sister Network"
        fill
        sizes="64px"
        className="object-contain"
        priority
      />
    </span>
  );
}

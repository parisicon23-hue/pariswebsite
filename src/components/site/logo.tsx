import Image from "@/components/ui/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

type Props = { logoUrl?: string | null; compact?: boolean; className?: string; light?: boolean };

export function Logo({ logoUrl, compact = false, className, light = false }: Props) {
  const src = logoUrl || "/brand-logo.png";
  return (
    <Link href="/" className={cn("inline-flex items-center", className)} aria-label="Paris Bathroom and Kitchen Solutions home">
      <Image
        src={src}
        alt="Paris Bathroom & Kitchen Solutions official logo"
        width={compact ? 140 : 190}
        height={compact ? 53 : 72}
        priority={!compact}
        className={cn("h-auto w-auto object-contain", compact ? "max-h-10" : "max-h-12", light && "brightness-0 invert")}
      />
    </Link>
  );
}

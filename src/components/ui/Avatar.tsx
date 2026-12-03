import Image from "next/image";

type AvatarSize = "sm" | "md" | "lg" | "xl";

export interface AvatarProps {
  src?: string | null;
  alt: string;
  fallback?: string;
  size?: AvatarSize;
  className?: string;
}

const SIZE_MAP: Record<AvatarSize, { px: number; cls: string }> = {
  sm: { px: 32, cls: "h-8 w-8 text-xs" },
  md: { px: 40, cls: "h-10 w-10 text-sm" },
  lg: { px: 64, cls: "h-16 w-16 text-xl" },
  xl: { px: 96, cls: "h-20 w-20 sm:h-24 sm:w-24 text-2xl sm:text-3xl" },
};

export function Avatar({
  src,
  alt,
  fallback,
  size = "md",
  className = "",
}: AvatarProps) {
  const { px, cls } = SIZE_MAP[size];
  const initial = (fallback ?? alt ?? "F")[0]?.toUpperCase();

  if (src) {
    return (
      <Image
        src={src}
        alt={alt}
        width={px}
        height={px}
        className={`shrink-0 rounded-full border border-border-warm object-cover ${cls} ${className}`}
      />
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full border border-border-warm bg-accent-soft font-serif font-normal text-accent ${cls} ${className}`}
      aria-label={alt}
    >
      {initial}
    </div>
  );
}

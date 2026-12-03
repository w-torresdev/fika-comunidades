import Image from "next/image";

type BookCoverSize = "xs" | "sm" | "md" | "lg";

export interface BookCoverProps {
  title: string;
  coverUrl?: string | null;
  author?: string | null;
  size?: BookCoverSize;
  className?: string;
  priority?: boolean;
}

const SIZE_MAP: Record<
  BookCoverSize,
  { width: number; height: number; cls: string; titleCls: string }
> = {
  xs: {
    width: 40,
    height: 60,
    cls: "w-10 h-[60px]",
    titleCls: "text-[8px] leading-tight p-1.5",
  },
  sm: {
    width: 56,
    height: 84,
    cls: "w-14 h-[84px]",
    titleCls: "text-[10px] leading-tight p-2",
  },
  md: {
    width: 80,
    height: 120,
    cls: "w-20 h-[120px]",
    titleCls: "text-xs leading-snug p-2.5",
  },
  lg: {
    width: 112,
    height: 168,
    cls: "w-28 h-[168px]",
    titleCls: "text-sm leading-snug p-3",
  },
};

export function BookCover({
  title,
  coverUrl,
  author,
  size = "md",
  className = "",
  priority = false,
}: BookCoverProps) {
  const { width, height, cls, titleCls } = SIZE_MAP[size];

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-l-[2px] rounded-r-[6px] border border-border-warm/80 bg-surface-subtle book-cover-shadow after:pointer-events-none after:absolute after:inset-y-0 after:left-0 after:w-[5px] after:bg-gradient-to-r after:from-black/15 after:via-white/20 after:to-transparent ${cls} ${className}`}
    >
      {coverUrl ? (
        <Image
          src={coverUrl}
          alt={author ? `Capa de ${title}, de ${author}` : `Capa de ${title}`}
          width={width}
          height={height}
          priority={priority}
          className="h-full w-full object-cover"
        />
      ) : (
        <div
          className={`flex h-full w-full flex-col items-center justify-between bg-surface-subtle text-center ${titleCls}`}
          aria-label={`Capa de ${title}`}
        >
          <span className="h-px w-4 bg-accent/50" aria-hidden="true" />
          <span className="line-clamp-4 font-serif font-medium text-foreground">
            {title}
          </span>
          <span className="h-px w-4 bg-border-warm" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}

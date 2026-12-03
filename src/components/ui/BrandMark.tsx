interface BrandMarkProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
}

const ICON_SIZES = {
  sm: "h-6 w-6",
  md: "h-7 w-7",
  lg: "h-8 w-8",
};

const TEXT_SIZES = {
  sm: "text-xl",
  md: "text-2xl",
  lg: "text-[26px]",
};

export function BrandMark({
  size = "md",
  showWordmark = true,
  className = "",
}: BrandMarkProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${ICON_SIZES[size]} shrink-0`}
        aria-hidden="true"
      >
        <path
          d="M4.5 6.5C4.5 5.67 5.17 5 6 5H11.5C12.88 5 14 6.12 14 7.5V22.5C14 21.4 13.1 20.5 12 20.5H6C5.17 20.5 4.5 19.83 4.5 19V6.5Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M23.5 6.5C23.5 5.67 22.83 5 22 5H16.5C15.12 5 14 6.12 14 7.5V22.5C14 21.4 14.9 20.5 16 20.5H22C22.83 20.5 23.5 19.83 23.5 19V6.5Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M17.5 5V13.5L19.25 12L21 13.5V5"
          fill="var(--accent)"
          stroke="var(--accent)"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
      </svg>
      {showWordmark && (
        <span
          className={`font-serif font-normal tracking-tight text-foreground ${TEXT_SIZES[size]}`}
        >
          Fika<span className="text-accent">.</span>
        </span>
      )}
    </span>
  );
}

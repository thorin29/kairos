/** v0.852: the gold trophy drawn before a family reward event's title. */
export function RewardTrophy({ className = "h-3 w-3" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`inline-block shrink-0 align-[-0.125em] ${className}`}
      role="img"
      aria-label="Family reward"
    >
      <path
        d="M7 3h10v2h3v3a4 4 0 0 1-4 4h-.4A5 5 0 0 1 13 14.9V17h3v3H8v-3h3v-2.1A5 5 0 0 1 8.4 12H8a4 4 0 0 1-4-4V5h3V3zm-1 4v1a2 2 0 0 0 1.2 1.8C7.1 9.2 7 8.6 7 8V7H6zm11 0v1c0 .6-.1 1.2-.2 1.8A2 2 0 0 0 18 8V7h-1z"
        fill="#f5b301"
        stroke="#7a5600"
        strokeWidth="1"
        strokeLinejoin="round"
        paintOrder="stroke"
      />
    </svg>
  );
}

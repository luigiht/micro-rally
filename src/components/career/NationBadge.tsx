/**
 * A rival's nationality as a small lettered badge: emoji flags render as
 * bare letters on Windows anyway, and letters read the same for everyone.
 */
export function NationBadge({ nation }: { nation: string }) {
  if (!nation) return null;
  return (
    <span className="mr-1.5 inline-block border border-ink/40 px-1 font-pixel text-[8px] leading-4 align-middle">
      {nation}
    </span>
  );
}

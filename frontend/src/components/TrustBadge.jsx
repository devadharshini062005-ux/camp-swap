export default function TrustBadge({ score, size = "sm" }) {
  const dims = size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-3 py-1 text-xs";
  return (
    <span className={`stamp inline-block rounded-sm font-semibold bg-[#FAF6EC] ${dims}`}>
      TRUST {score.toFixed(1)}
    </span>
  );
}

type BrandMarkProps = {
  compact?: boolean;
};

export function BrandMark({ compact = false }: BrandMarkProps) {
  return (
    <div className="flex items-center gap-3" aria-label="StaffLedger">
      <span
        className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-400 text-sm font-bold tracking-tight text-slate-950 shadow-[0_8px_24px_rgba(52,211,153,0.18)]"
        aria-hidden="true"
      >
        SL
      </span>
      {!compact && (
        <span className="text-lg font-semibold tracking-[-0.03em] text-white">
          Staff<span className="text-emerald-300">Ledger</span>
        </span>
      )}
    </div>
  );
}

export default function AiTypingIndicator() {
  return (
    <div className="flex items-center gap-2 pl-11" role="status" aria-label="Assistant is thinking">
      {[0, 1, 2].map((dot) => (
        <span
          key={dot}
          className="h-1.5 w-1.5 animate-bounce rounded-full bg-violetGlow"
          style={{ animationDelay: `${dot * 120}ms` }}
        />
      ))}
      <span className="text-[11px] text-muted">Checking match data…</span>
    </div>
  );
}

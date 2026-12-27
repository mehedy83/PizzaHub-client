export default function Stars({ rating = 0, className = "" }) {
  const value = Math.round(Number(rating) || 0);
  return (
    <span className={`inline-flex items-center gap-0.5 text-amber-500 ${className}`} aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= value ? "" : "text-orange-200 dark:text-orange-900"}>★</span>
      ))}
      {Number(rating) > 0 && <span className="ml-1 text-xs font-bold text-muted-foreground">{Number(rating).toFixed(1)}</span>}
    </span>
  );
}

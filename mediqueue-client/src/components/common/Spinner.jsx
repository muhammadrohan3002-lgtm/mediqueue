export function Spinner({ label = 'Loading...', fullScreen = false }) {
  return (
    <div
      className={
        fullScreen
          ? 'min-h-[65vh] flex flex-col items-center justify-center gap-3 px-4'
          : 'py-16 flex flex-col items-center justify-center gap-3 px-4'
      }
      role="status"
      aria-live="polite"
    >
      <div className="relative h-12 w-12">
        <div className="absolute inset-0 rounded-full border-4 border-brand-200 dark:border-slate-800" />
        <div className="absolute inset-0 rounded-full border-4 border-brand-600 border-t-transparent animate-spin" />
      </div>
      <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{label}</p>
    </div>
  );
}

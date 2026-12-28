import type { ToastMessage } from '../types/page';

export function ToastStack({ toasts }: { toasts: ToastMessage[] }) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-[76px] xl:bottom-5 left-1/2 -translate-x-1/2 z-[60] flex flex-col items-center gap-2 pointer-events-none px-4 w-full max-w-md"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`px-3.5 py-2 rounded-[8px] text-[12.5px] font-medium shadow-[var(--shadow-lg)] border bc-rise ${
            t.tone === 'error'
              ? 'bg-[var(--stretch-bg)] text-[var(--stretch-fg)] border-[var(--stretch-border)]'
              : t.tone === 'success'
                ? 'bg-[var(--btn-dark)] text-white border-white/15'
                : 'bg-[var(--btn-dark)] text-white border-white/15'
          }`}
        >
          {t.text}
        </div>
      ))}
    </div>
  );
}

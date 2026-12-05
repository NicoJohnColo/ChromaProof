import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { useToastStore, type ToastTone } from './toast';

const ICONS: Record<ToastTone, typeof Info> = {
  neutral: Info,
  success: CheckCircle2,
  error: AlertCircle,
};

const ICON_COLOR: Record<ToastTone, string> = {
  neutral: 'text-zinc-400',
  success: 'text-emerald-400',
  error: 'text-rose-400',
};

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 left-1/2 z-[60] flex -translate-x-1/2 flex-col items-center gap-2"
    >
      {toasts.map((toast) => {
        const Icon = ICONS[toast.tone];
        return (
          <div
            key={toast.id}
            className="cp-toast inline-flex items-center gap-2 rounded-full bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-50 shadow-xl"
          >
            <Icon className={`h-3.5 w-3.5 ${ICON_COLOR[toast.tone]}`} />
            {toast.message}
          </div>
        );
      })}
    </div>
  );
}

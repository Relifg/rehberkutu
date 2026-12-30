import { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(onClose, 3800);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const styles = {
    success: 'border-sage-200 bg-sage-50 text-sage-900',
    error: 'border-rose-200 bg-rose-50 text-rose-900',
    info: 'border-slate-200 bg-white text-navy-900',
  };

  const Icon =
    toast.type === 'error'
      ? AlertCircle
      : toast.type === 'info'
        ? Info
        : CheckCircle2;

  const iconColor =
    toast.type === 'error'
      ? 'text-rose-600'
      : toast.type === 'info'
        ? 'text-sage-600'
        : 'text-sage-600';

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm animate-[fadeIn_0.2s_ease-out]">
      <div
        className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 shadow-elevated ${styles[toast.type || 'success']}`}
        role="status"
      >
        <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconColor}`} />
        <p className="text-sm font-medium leading-snug">{toast.message}</p>
        <button
          type="button"
          onClick={onClose}
          className="ml-1 rounded-lg p-1 text-slate-400 transition-colors hover:bg-black/5 hover:text-slate-700"
          aria-label="Bildirimi kapat"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

import { CheckCircle2, X } from 'lucide-react';

export default function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[60] max-w-sm">
      <div className="flex items-center gap-2.5 bg-slate-900 text-white text-sm font-medium px-4 py-2.5 rounded-xl shadow-lg border border-slate-700/60">
        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
        <span>{toast.message}</span>
        <button
          type="button"
          onClick={onDismiss}
          className="ml-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
          aria-label="Dismiss notification"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

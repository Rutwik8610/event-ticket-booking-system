import { AlertCircle, CheckCircle2, X } from "lucide-react";

export type ToastType = "success" | "error";

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  message: string;
  detail?: string;
  isExiting?: boolean;
}

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed inset-x-4 top-4 z-50 flex flex-col gap-3 sm:inset-x-auto sm:right-6 sm:top-20 sm:w-full sm:max-w-sm"
    >
      {toasts.map((toast) => {
        const isSuccess = toast.type === "success";
        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl border bg-[#11182B]/95 p-4 shadow-2xl backdrop-blur-md transition-all duration-300 ${
              isSuccess
                ? "border-emerald-500/35 shadow-emerald-500/10"
                : "border-rose-500/35 shadow-rose-500/10"
            } ${
              toast.isExiting
                ? "translate-y-2 opacity-0 sm:translate-x-4 sm:translate-y-0"
                : "translate-y-0 opacity-100 sm:translate-x-0"
            }`}
          >
            <span
              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                isSuccess
                  ? "bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30"
                  : "bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30"
              }`}
            >
              {isSuccess ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : (
                <AlertCircle className="h-5 w-5" />
              )}
            </span>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-white">{toast.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-300">{toast.message}</p>
              {toast.detail && (
                <p className="mt-1 text-xs font-medium text-violet-300">{toast.detail}</p>
              )}
            </div>

            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

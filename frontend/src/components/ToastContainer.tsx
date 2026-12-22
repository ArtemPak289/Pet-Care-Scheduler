import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastMessage } from '../types';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: number) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  return (
    <div className="no-print pointer-events-none fixed right-5 bottom-5 z-[70] flex w-full max-w-sm flex-col gap-2.5">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const isSuccess = toast.kind === 'success';
          const isError = toast.kind === 'error';
          const Icon = isSuccess ? CheckCircle2 : isError ? AlertCircle : Info;

          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 20, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              role="status"
              className={`pointer-events-auto flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-[0_14px_34px_-10px_rgba(28,25,23,0.28)] backdrop-blur-md ${
                isSuccess
                  ? 'border-[#1e3a2f]/15 bg-[#1e3a2f] text-[#f5f3ee]'
                  : isError
                    ? 'border-[#b84420]/30 bg-[#b84420] text-white'
                    : 'border-black/10 bg-white/95 text-[#1c1917]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0 opacity-90" />
              <p className="flex-1 leading-snug">{toast.message}</p>
              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                aria-label="Dismiss notification"
                className="rounded-full p-1 opacity-70 transition hover:bg-white/15 hover:opacity-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

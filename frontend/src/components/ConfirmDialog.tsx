import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Delete',
  busy = false,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} title={title} onClose={onCancel} maxWidthClass="max-w-md">
      <div className="flex gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#fbeae4] text-[#b84420]">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <p className="pt-0.5 text-sm leading-relaxed text-[#4e4943]">{description}</p>
      </div>
      <div className="mt-6 flex justify-end gap-2.5">
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          className="rounded-full border border-black/12 bg-white px-5 py-2 text-sm font-medium text-[#1c1917] transition hover:bg-[#f5f0e7] disabled:opacity-60"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={busy}
          className="rounded-full bg-[#b84420] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#9c3718] disabled:opacity-60"
        >
          {busy ? 'Removing...' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

import { ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/badge';
import { Modal } from '@/components/modal';

interface ConfirmDialogProps {
    open: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    onConfirm: () => void;
    onClose: () => void;
    processing?: boolean;
}

export function ConfirmDialog({
    open,
    title,
    description,
    confirmLabel,
    onConfirm,
    onClose,
    processing = false,
}: ConfirmDialogProps) {
    return (
        <Modal open={open} title={title} onClose={onClose} width="sm">
            <div className="flex items-start gap-3">
                <Badge
                    tone="positive"
                    className="flex size-10 shrink-0 items-center justify-center rounded-full p-0"
                >
                    <ShieldCheck size={20} aria-hidden="true" />
                </Badge>
                <p className="font-body text-body-sm text-medium-brown">
                    {description}
                </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-card-border pt-4">
                <button
                    type="button"
                    onClick={onClose}
                    disabled={processing}
                    className="cursor-pointer rounded border border-card-border bg-pale-cream px-4 py-2.5 font-body text-label-lg text-warm-brown transition-colors hover:bg-warm-cream disabled:cursor-not-allowed disabled:opacity-60"
                >
                    Batal
                </button>
                <button
                    type="button"
                    onClick={onConfirm}
                    disabled={processing}
                    className="cursor-pointer rounded bg-savings-green px-5 py-2.5 font-body text-label-lg text-light-on-primary transition-colors hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {processing ? 'Memproses...' : confirmLabel}
                </button>
            </div>
        </Modal>
    );
}

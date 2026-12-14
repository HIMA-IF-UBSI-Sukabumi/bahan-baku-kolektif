import { TriangleAlert } from 'lucide-react';
import { Modal } from '@/components/modal';
import type { AccountAddress } from '../types';

interface DeleteAddressDialogProps {
    address: AccountAddress | null;
    processing: boolean;
    onConfirm: () => void;
    onClose: () => void;
}

export function DeleteAddressDialog({
    address,
    processing,
    onConfirm,
    onClose,
}: DeleteAddressDialogProps) {
    return (
        <Modal
            open={address !== null}
            title="Hapus Alamat?"
            onClose={onClose}
            width="sm"
        >
            <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-light-error-container text-danger-red">
                    <TriangleAlert size={20} aria-hidden="true" />
                </span>
                <p className="font-body text-body-sm text-medium-brown">
                    Alamat{' '}
                    <span className="font-semibold text-warm-brown">
                        {address?.label}
                    </span>{' '}
                    akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.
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
                    className="cursor-pointer rounded bg-danger-red px-5 py-2.5 font-body text-label-lg text-light-on-tertiary transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {processing ? 'Menghapus...' : 'Hapus Alamat'}
                </button>
            </div>
        </Modal>
    );
}

import { useEffect, useId, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ModalWidth = 'sm' | 'md' | 'lg' | 'xl';

interface ModalProps {
    open: boolean;
    title: string;
    onClose: () => void;
    children: ReactNode;
    width?: ModalWidth;
    className?: string;
}

const widthClasses: Record<ModalWidth, string> = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
};

export function Modal({
    open,
    title,
    onClose,
    children,
    width = 'md',
    className,
}: ModalProps) {
    const titleId = useId();

    useEffect(() => {
        if (!open) {
            return;
        }

        const closeOnEscape = (event: KeyboardEvent): void => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        window.addEventListener('keydown', closeOnEscape);

        return () => window.removeEventListener('keydown', closeOnEscape);
    }, [open, onClose]);

    if (!open) {
        return null;
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-warm-brown/60 p-0 sm:items-center sm:p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                className={cn(
                    'flex max-h-[92vh] w-full flex-col overflow-y-auto rounded-t-xl border border-card-border bg-light-surface-container-lowest p-4 shadow-lg sm:rounded-xl sm:p-6',
                    widthClasses[width],
                    className,
                )}
            >
                <header className="mb-4 flex items-center justify-between gap-3 border-b border-card-border pb-3">
                    <h2
                        id={titleId}
                        className="font-headline text-title-md text-warm-brown"
                    >
                        {title}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup dialog"
                        className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-medium-brown transition-colors hover:bg-pale-cream focus-visible:outline-2 focus-visible:outline-amber-hover"
                    >
                        <X size={18} aria-hidden="true" />
                    </button>
                </header>
                {children}
            </section>
        </div>
    );
}

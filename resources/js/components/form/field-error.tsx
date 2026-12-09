import { AlertCircle } from 'lucide-react';

export function FieldError({ id, message }: { id: string; message?: string }) {
    if (!message) {
        return null;
    }

    return (
        <div
            id={id}
            role="alert"
            className="flex items-start gap-1 text-danger-red"
        >
            <AlertCircle
                className="mt-0.5 h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
            />
            <span className="font-body text-label-sm">{message}</span>
        </div>
    );
}

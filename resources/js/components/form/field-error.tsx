import { ErrorCircleIcon } from '@/components/icons';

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
            <ErrorCircleIcon className="mt-0.5 shrink-0 text-body-sm" />
            <span className="font-body text-label-sm">{message}</span>
        </div>
    );
}

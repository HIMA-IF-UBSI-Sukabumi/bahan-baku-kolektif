import { CheckCircle2 } from 'lucide-react';

interface SuccessNoticeProps {
    message: string | null;
}

export function SuccessNotice({ message }: SuccessNoticeProps) {
    if (!message) {
        return null;
    }

    return (
        <p
            role="status"
            className="flex items-center gap-2 rounded-lg border border-savings-green/25 bg-savings-bg px-4 py-3 font-body text-body-sm text-savings-green"
        >
            <CheckCircle2 size={18} aria-hidden="true" />
            {message}
        </p>
    );
}

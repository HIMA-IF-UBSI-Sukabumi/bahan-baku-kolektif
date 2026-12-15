interface FlashNoticeProps {
    message: string | null | undefined;
    tone: 'success' | 'info';
}

export function FlashNotice({ message, tone }: FlashNoticeProps) {
    if (!message) {
        return null;
    }

    const toneClass =
        tone === 'success'
            ? 'border-primary-green/20 bg-light-success-container text-dark-green'
            : 'border-card-border bg-cream text-warm-brown';

    return (
        <div
            role="status"
            className={`rounded-lg border px-4 py-3 font-body text-body-sm ${toneClass}`}
        >
            {message}
        </div>
    );
}

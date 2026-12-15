interface RefundReasonCardProps {
    reason: string;
}

export function RefundReasonCard({ reason }: RefundReasonCardProps) {
    return (
        <section className="flex flex-col gap-2 rounded-xl border border-card-border bg-light-surface-container-lowest p-5 shadow-sm sm:p-6">
            <h2 className="border-b border-card-border pb-3 font-headline text-title-md text-warm-brown">
                Alasan Refund
            </h2>
            <p className="font-body text-body-sm text-medium-brown">{reason}</p>
        </section>
    );
}

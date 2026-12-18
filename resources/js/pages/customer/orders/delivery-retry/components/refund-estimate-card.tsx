interface RefundEstimateCardProps {
    estimate: {
        subtotal: number;
        customerShippingAmount: number;
        total: number;
    };
}

const rupiah = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

function Row({
    label,
    value,
    bold = false,
}: {
    label: string;
    value: number;
    bold?: boolean;
}) {
    return (
        <div className="flex items-center justify-between gap-4">
            <span
                className={`font-body text-body-sm ${bold ? 'font-semibold text-warm-brown' : 'text-muted-brown'}`}
            >
                {label}
            </span>
            <span
                className={`font-body text-body-sm ${bold ? 'font-semibold text-warm-brown' : 'text-warm-brown'}`}
            >
                {rupiah.format(value)}
            </span>
        </div>
    );
}

export function RefundEstimateCard({ estimate }: RefundEstimateCardProps) {
    return (
        <div className="rounded-xl border border-card-border bg-white p-4 sm:p-5">
            <h2 className="font-heading text-title-sm text-warm-brown">
                Estimasi refund
            </h2>
            <p className="text-muted-brown mt-1 font-body text-body-sm">
                Ditampilkan jika kirim ulang ditolak atau waktu keputusan habis.
            </p>
            <div className="mt-4 space-y-3">
                <Row label="Subtotal produk" value={estimate.subtotal} />
                <Row
                    label="Ongkir yang kamu bayar"
                    value={estimate.customerShippingAmount}
                />
                <div className="border-t border-card-border pt-3">
                    <Row
                        label="Estimasi total refund"
                        value={estimate.total}
                        bold
                    />
                </div>
            </div>
            <p className="bg-cream text-caption mt-4 rounded-lg px-3 py-2 font-body text-medium-brown">
                Ongkir yang ditanggung supplier tidak dikembalikan.
            </p>
        </div>
    );
}

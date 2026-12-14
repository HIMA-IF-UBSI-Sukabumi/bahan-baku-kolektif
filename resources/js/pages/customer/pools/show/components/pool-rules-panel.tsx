import { BadgeCheck, Clock, RotateCcw } from 'lucide-react';

const rules = [
    {
        icon: Clock,
        iconClassName: 'text-warm-brown',
        text: 'Kuota dikunci saat kamu bergabung dan harus dibayar sebelum waktu reservasi habis',
    },
    {
        icon: BadgeCheck,
        iconClassName: 'text-savings-green',
        text: 'Pool diproses jika MOQ tercapai dan ditutup supplier',
    },
    {
        icon: RotateCcw,
        iconClassName: 'text-info-blue',
        text: 'Jika pengiriman gagal, dana dikembalikan otomatis',
    },
] as const;

export function PoolRulesPanel() {
    return (
        <ul className="flex flex-col gap-3">
            {rules.map((rule) => {
                const Icon = rule.icon;

                return (
                    <li
                        key={rule.text}
                        className="flex items-start gap-3 rounded border border-card-border bg-pale-cream p-3.5"
                    >
                        <Icon
                            className={`size-4 shrink-0 ${rule.iconClassName}`}
                            aria-hidden="true"
                        />
                        <span className="font-body text-body-sm text-warm-brown">
                            {rule.text}
                        </span>
                    </li>
                );
            })}
        </ul>
    );
}

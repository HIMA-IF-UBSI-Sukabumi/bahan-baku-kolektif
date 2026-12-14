import {
    CircleCheck,
    CircleX,
    Clock3,
    LockKeyhole,
    PackageCheck,
    Play,
} from 'lucide-react';
import { Badge, type BadgeTone } from '@/components/badge';
import type { PayoutStatus, PoolStatus } from '../types';

type DashboardStatus = PoolStatus | PayoutStatus;

interface StatusPresentation {
    label: string;
    tone: BadgeTone;
    Icon: typeof Clock3;
}

const presentation: Record<DashboardStatus, StatusPresentation> = {
    DRAFT: { label: 'Draft', tone: 'neutral', Icon: Clock3 },
    OPEN: { label: 'Aktif', tone: 'neutral', Icon: Play },
    MOQ_REACHED: { label: 'MOQ Tercapai', tone: 'warning', Icon: CircleCheck },
    LOCKED: { label: 'Ditutup', tone: 'info', Icon: LockKeyhole },
    PROCESSING: { label: 'Diproses', tone: 'info', Icon: Clock3 },
    COMPLETED: { label: 'Selesai', tone: 'positive', Icon: PackageCheck },
    EXPIRED: { label: 'Berakhir', tone: 'negative', Icon: CircleX },
    CANCELED: { label: 'Dibatalkan', tone: 'negative', Icon: CircleX },
    PAID: { label: 'Dibayar', tone: 'positive', Icon: CircleCheck },
    FAILED: { label: 'Gagal', tone: 'negative', Icon: CircleX },
    PENDING: { label: 'Menunggu', tone: 'warning', Icon: Clock3 },
};

interface StatusBadgeProps {
    status: DashboardStatus;
    className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
    const { label, tone, Icon } = presentation[status] ?? {
        label: 'Status tidak dikenal',
        tone: 'neutral',
        Icon: Clock3,
    };

    return (
        <Badge tone={tone} className={className}>
            <Icon size={14} aria-hidden="true" />
            {label}
        </Badge>
    );
}

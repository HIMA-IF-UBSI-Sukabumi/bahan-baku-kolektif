import { CircleCheck, CircleX, Clock3 } from 'lucide-react';
import { Badge, type BadgeTone } from '@/components/badge';
import type { VerificationStatus } from '../types';

interface StatusBadgeProps {
    status: VerificationStatus;
    className?: string;
}

const statusPresentation: Record<
    VerificationStatus,
    { label: string; tone: BadgeTone; Icon: typeof Clock3 }
> = {
    PENDING: { label: 'Menunggu', tone: 'warning', Icon: Clock3 },
    VERIFIED: { label: 'Terverifikasi', tone: 'positive', Icon: CircleCheck },
    REJECTED: { label: 'Ditolak', tone: 'negative', Icon: CircleX },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
    const { label, tone, Icon } = statusPresentation[status];

    return (
        <Badge tone={tone} className={className}>
            <Icon size={14} aria-hidden="true" />
            {label}
        </Badge>
    );
}

import { TriangleAlert } from 'lucide-react';
import { ChartCard } from '@/components/chart-card';
import { DataTable } from '@/components/data-table';
import type { AttentionItem } from '../dashboard.types';
import { attentionColumns } from './dashboard-columns';

interface AttentionTableProps {
    items: AttentionItem[];
}

export function AttentionTable({ items }: AttentionTableProps) {
    return (
        <ChartCard
            title="Perlu Perhatian"
            icon={TriangleAlert}
            iconTone="danger"
            action={
                <span className="rounded-full bg-light-error-container px-2.5 py-0.5 font-body text-label-sm text-danger-red tabular-nums">
                    {items.length} item
                </span>
            }
        >
            <DataTable
                columns={attentionColumns}
                rows={items}
                rowKey={(item) => item.id}
                emptyMessage="Tidak ada item yang perlu perhatian."
            />
        </ChartCard>
    );
}

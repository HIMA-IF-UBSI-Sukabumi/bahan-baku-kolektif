import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface DataTableColumn<Row> {
    key: string;
    header?: string;
    cell: (row: Row) => ReactNode;
    className?: string;
    headerClassName?: string;
}

export interface DataTableProps<Row> {
    columns: DataTableColumn<Row>[];
    rows: Row[];
    rowKey: (row: Row) => string;
    emptyMessage?: string;
    className?: string;
}

export function DataTable<Row>({
    columns,
    rows,
    rowKey,
    emptyMessage = 'Tidak ada data.',
    className,
}: DataTableProps<Row>) {
    const hasHeader = columns.some((column) => Boolean(column.header));

    return (
        <div className={cn('w-full overflow-x-auto', className)}>
            <table className="w-full border-collapse text-left">
                {hasHeader ? (
                    <thead>
                        <tr className="border-b border-card-border">
                            {columns.map((column) => (
                                <th
                                    key={column.key}
                                    scope="col"
                                    className={cn(
                                        'pb-2 font-body text-label-sm text-medium-brown',
                                        column.headerClassName,
                                    )}
                                >
                                    {column.header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                ) : null}

                <tbody className="divide-y divide-card-border">
                    {rows.length === 0 ? (
                        <tr>
                            <td
                                colSpan={columns.length}
                                className="py-6 text-center font-body text-body-sm text-medium-brown"
                            >
                                {emptyMessage}
                            </td>
                        </tr>
                    ) : (
                        rows.map((row) => (
                            <tr key={rowKey(row)}>
                                {columns.map((column) => (
                                    <td
                                        key={column.key}
                                        className={cn(
                                            'py-3 align-middle font-body text-body-sm text-warm-brown',
                                            column.className,
                                        )}
                                    >
                                        {column.cell(row)}
                                    </td>
                                ))}
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}

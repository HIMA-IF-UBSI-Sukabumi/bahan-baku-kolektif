import { Search } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { SupplierVerificationFilters } from '../types';

interface VerificationFiltersProps {
    filters: SupplierVerificationFilters;
    onApply: (
        filters: Pick<
            SupplierVerificationFilters,
            'search' | 'dateFrom' | 'dateTo'
        >,
    ) => void;
}

export function VerificationFilters({
    filters,
    onApply,
}: VerificationFiltersProps) {
    const [search, setSearch] = useState(filters.search);
    const [dateFrom, setDateFrom] = useState(filters.dateFrom);
    const [dateTo, setDateTo] = useState(filters.dateTo);
    const dateFromInput = useRef<HTMLInputElement>(null);
    const dateToInput = useRef<HTMLInputElement>(null);

    const openDatePicker = (input: HTMLInputElement | null): void => {
        if (!input) {
            return;
        }

        try {
            if (typeof input.showPicker === 'function') {
                input.showPicker();
                return;
            }
        } catch {
            input.focus();
            return;
        }

        input.focus();
    };

    useEffect(() => {
        setSearch(filters.search);
        setDateFrom(filters.dateFrom);
        setDateTo(filters.dateTo);
    }, [filters]);

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        onApply({ search, dateFrom, dateTo });
    };

    return (
        <form
            onSubmit={submit}
            className="grid grid-cols-1 gap-2.5 sm:grid-cols-[minmax(15rem,1fr)_auto_auto_auto]"
        >
            <label className="relative min-w-0">
                <span className="sr-only">Cari nama usaha atau email</span>
                <Search
                    size={17}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-medium-brown"
                />
                <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Cari usaha atau email..."
                    className="w-full rounded border border-card-border bg-light-surface-container-lowest py-2 pr-3 pl-9 font-body text-body-sm text-warm-brown placeholder:text-medium-brown/70 focus:border-harvest-amber focus:ring-2 focus:ring-harvest-amber/20 focus:outline-none"
                />
            </label>

            <label
                onClick={() => openDatePicker(dateFromInput.current)}
                className="flex cursor-pointer items-center gap-2 rounded border border-card-border bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-medium-brown"
            >
                <span className="shrink-0 text-label-sm">Dari</span>
                <input
                    ref={dateFromInput}
                    type="date"
                    value={dateFrom}
                    max={dateTo || undefined}
                    onChange={(event) => setDateFrom(event.target.value)}
                    aria-label="Tanggal pendaftaran dari"
                    className="min-w-0 cursor-pointer border-0 bg-transparent p-0 font-body text-body-sm text-warm-brown outline-none focus:ring-0"
                />
            </label>

            <label
                onClick={() => openDatePicker(dateToInput.current)}
                className="flex cursor-pointer items-center gap-2 rounded border border-card-border bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-medium-brown"
            >
                <span className="shrink-0 text-label-sm">Sampai</span>
                <input
                    ref={dateToInput}
                    type="date"
                    value={dateTo}
                    min={dateFrom || undefined}
                    onChange={(event) => setDateTo(event.target.value)}
                    aria-label="Tanggal pendaftaran sampai"
                    className="min-w-0 cursor-pointer border-0 bg-transparent p-0 font-body text-body-sm text-warm-brown outline-none focus:ring-0"
                />
            </label>

            <button
                type="submit"
                className="cursor-pointer rounded bg-harvest-amber px-4 py-2 font-body text-label-sm text-on-harvest-amber transition-colors hover:bg-amber-hover"
            >
                Cari
            </button>
        </form>
    );
}

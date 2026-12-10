import { Search } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { MonitoringFilters, StatusOption } from '../types';

interface MonitoringFiltersProps {
    filters: MonitoringFilters;
    errors: Record<string, string>;
    processing: boolean;
    onApply: (filters: Partial<MonitoringFilters>) => void;
    onReset: () => void;
    /** Label of the section this filter bar controls, used for accessible names. */
    sectionLabel: string;
    searchPlaceholder: string;
    status: string;
    statusOptions: StatusOption[];
    statusError?: string;
    onStatusChange: (status: string) => void;
}

export function MonitoringFilters({
    filters,
    errors,
    processing,
    onApply,
    onReset,
    sectionLabel,
    searchPlaceholder,
    status,
    statusOptions,
    statusError,
    onStatusChange,
}: MonitoringFiltersProps) {
    const [search, setSearch] = useState(filters.search);
    const [dateFrom, setDateFrom] = useState(filters.dateFrom);
    const [dateTo, setDateTo] = useState(filters.dateTo);

    useEffect(() => {
        setSearch(filters.search);
        setDateFrom(filters.dateFrom);
        setDateTo(filters.dateTo);
    }, [filters.search, filters.dateFrom, filters.dateTo]);

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        onApply({ search, dateFrom, dateTo });
    };

    const chips = [{ value: '', label: 'Semua' }, ...statusOptions];

    return (
        <div className="flex flex-wrap items-center justify-between gap-3">
            <div
                role="group"
                aria-label={`Filter status ${sectionLabel}`}
                className="flex flex-wrap items-center gap-1.5"
            >
                {chips.map((chip) => {
                    const isActive = chip.value === status;

                    return (
                        <button
                            key={chip.value || 'all'}
                            type="button"
                            aria-pressed={isActive}
                            disabled={processing}
                            onClick={() => onStatusChange(chip.value)}
                            className={`duration-state-change cursor-pointer rounded-full px-3 py-1.5 font-body text-label-sm whitespace-nowrap transition-colors ease-state-change focus-visible:outline-2 focus-visible:outline-harvest-amber disabled:pointer-events-none disabled:opacity-60 ${
                                isActive
                                    ? 'bg-harvest-amber text-on-harvest-amber'
                                    : 'border border-card-border bg-light-surface-container-lowest text-warm-brown hover:bg-pale-cream'
                            }`}
                        >
                            {chip.label}
                        </button>
                    );
                })}
            </div>

            <form
                onSubmit={submit}
                className="flex flex-wrap items-center gap-2"
            >
                <label className="relative min-w-0">
                    <span className="sr-only">
                        Cari {sectionLabel.toLowerCase()}
                    </span>
                    <Search
                        size={16}
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-medium-brown"
                    />
                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder={searchPlaceholder}
                        className="w-52 rounded border border-card-border bg-light-surface-container-lowest py-1.5 pr-3 pl-8 font-body text-body-sm text-warm-brown placeholder:text-medium-brown/70 focus:border-harvest-amber focus:ring-2 focus:ring-harvest-amber/20 focus:outline-none"
                    />
                </label>

                <label className="flex flex-col gap-1 font-body text-label-sm text-medium-brown">
                    <span className="sr-only">Tanggal dari</span>
                    <input
                        type="date"
                        value={dateFrom}
                        max={dateTo || undefined}
                        onChange={(event) => setDateFrom(event.target.value)}
                        aria-label={`Tanggal dari ${sectionLabel.toLowerCase()}`}
                        aria-invalid={Boolean(errors.date_from)}
                        className="rounded border border-card-border bg-light-surface-container-lowest px-2.5 py-1.5 font-body text-body-sm text-warm-brown focus:border-harvest-amber focus:ring-2 focus:ring-harvest-amber/20 focus:outline-none"
                    />
                </label>

                <span
                    aria-hidden="true"
                    className="font-body text-body-sm text-medium-brown"
                >
                    –
                </span>

                <label className="flex flex-col gap-1 font-body text-label-sm text-medium-brown">
                    <span className="sr-only">Tanggal sampai</span>
                    <input
                        type="date"
                        value={dateTo}
                        min={dateFrom || undefined}
                        onChange={(event) => setDateTo(event.target.value)}
                        aria-label={`Tanggal sampai ${sectionLabel.toLowerCase()}`}
                        aria-invalid={Boolean(errors.date_to)}
                        className="rounded border border-card-border bg-light-surface-container-lowest px-2.5 py-1.5 font-body text-body-sm text-warm-brown focus:border-harvest-amber focus:ring-2 focus:ring-harvest-amber/20 focus:outline-none"
                    />
                </label>

                <button
                    type="submit"
                    disabled={processing}
                    className="duration-state-change cursor-pointer rounded bg-harvest-amber px-3.5 py-1.5 font-body text-label-sm whitespace-nowrap text-on-harvest-amber transition-colors ease-state-change hover:bg-amber-hover disabled:pointer-events-none disabled:opacity-60"
                >
                    {processing ? 'Memuat...' : 'Terapkan'}
                </button>

                <button
                    type="button"
                    onClick={onReset}
                    disabled={processing}
                    className="duration-state-change cursor-pointer rounded border border-card-border bg-pale-cream px-3.5 py-1.5 font-body text-label-sm whitespace-nowrap text-warm-brown transition-colors ease-state-change hover:bg-light-surface-container disabled:pointer-events-none disabled:opacity-60"
                >
                    Reset filter
                </button>
            </form>

            {statusError || errors.date_from || errors.date_to ? (
                <p
                    role="alert"
                    className="w-full font-body text-label-sm text-danger-red"
                >
                    {statusError ?? errors.date_from ?? errors.date_to}
                </p>
            ) : null}
        </div>
    );
}

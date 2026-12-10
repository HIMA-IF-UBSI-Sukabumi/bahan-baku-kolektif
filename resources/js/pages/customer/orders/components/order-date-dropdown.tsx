import { Calendar, Check, ChevronDown } from 'lucide-react';
import { type KeyboardEvent, useEffect, useId, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import type { OrderDateFilter } from '../types';

interface OrderDateDropdownProps {
    value: OrderDateFilter;
    onChange: (date: OrderDateFilter) => void;
}

const dateOptions: Array<{ value: OrderDateFilter; label: string }> = [
    { value: 'all', label: 'Semua Tanggal' },
    { value: '7d', label: '7 Hari Terakhir' },
    { value: '30d', label: '30 Hari Terakhir' },
    { value: '90d', label: '3 Bulan Terakhir' },
];

function getOptionIndex(value: OrderDateFilter): number {
    const index = dateOptions.findIndex((option) => option.value === value);

    return index >= 0 ? index : 0;
}

export function OrderDateDropdown({ value, onChange }: OrderDateDropdownProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(() => getOptionIndex(value));
    const containerRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const listboxRef = useRef<HTMLDivElement>(null);
    const listboxId = useId();
    const selectedOption =
        dateOptions.find((option) => option.value === value) ?? dateOptions[0];

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        listboxRef.current?.focus();

        const handlePointerDown = (event: MouseEvent): void => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handlePointerDown);

        return () =>
            document.removeEventListener('mousedown', handlePointerDown);
    }, [isOpen]);

    const openListbox = (): void => {
        setActiveIndex(getOptionIndex(value));
        setIsOpen(true);
    };

    const closeListbox = (): void => {
        setIsOpen(false);
        triggerRef.current?.focus();
    };

    const selectOption = (option: (typeof dateOptions)[number]): void => {
        setIsOpen(false);
        triggerRef.current?.focus();

        if (option.value !== value) {
            onChange(option.value);
        }
    };

    const handleTriggerKeyDown = (
        event: KeyboardEvent<HTMLButtonElement>,
    ): void => {
        if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
            event.preventDefault();
            openListbox();
        } else if (event.key === 'Escape') {
            setIsOpen(false);
        }
    };

    const handleListboxKeyDown = (
        event: KeyboardEvent<HTMLDivElement>,
    ): void => {
        switch (event.key) {
            case 'ArrowDown':
                event.preventDefault();
                setActiveIndex(
                    (previous) => (previous + 1) % dateOptions.length,
                );
                break;
            case 'ArrowUp':
                event.preventDefault();
                setActiveIndex(
                    (previous) =>
                        (previous - 1 + dateOptions.length) %
                        dateOptions.length,
                );
                break;
            case 'Home':
                event.preventDefault();
                setActiveIndex(0);
                break;
            case 'End':
                event.preventDefault();
                setActiveIndex(dateOptions.length - 1);
                break;
            case 'Enter':
            case ' ':
                event.preventDefault();
                selectOption(dateOptions[activeIndex]);
                break;
            case 'Escape':
                event.preventDefault();
                closeListbox();
                break;
            case 'Tab':
                setIsOpen(false);
                break;
        }
    };

    return (
        <div
            ref={containerRef}
            className="relative flex w-full items-center gap-2 sm:w-auto sm:shrink-0"
        >
            <Calendar
                className="size-4 shrink-0 text-light-on-surface-variant"
                aria-hidden="true"
            />

            <div className="relative flex-1 sm:flex-initial">
                <button
                    ref={triggerRef}
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={isOpen}
                    aria-controls={isOpen ? listboxId : undefined}
                    aria-label="Filter tanggal pesanan"
                    onClick={() => (isOpen ? setIsOpen(false) : openListbox())}
                    onKeyDown={handleTriggerKeyDown}
                    className={cn(
                        'duration-state-change flex w-full cursor-pointer items-center justify-between gap-2 rounded border bg-light-surface-container-lowest py-2.5 pr-3 pl-3 font-body text-body-sm whitespace-nowrap text-warm-brown transition-colors ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber sm:w-auto sm:min-w-48',
                        isOpen
                            ? 'border-harvest-amber'
                            : 'border-card-border hover:bg-warm-cream',
                    )}
                >
                    <span>{selectedOption.label}</span>
                    <ChevronDown
                        className={cn(
                            'duration-state-change size-4 shrink-0 text-light-on-surface-variant transition-transform ease-state-change',
                            isOpen && 'rotate-180',
                        )}
                        aria-hidden="true"
                    />
                </button>

                {isOpen ? (
                    <div
                        ref={listboxRef}
                        id={listboxId}
                        role="listbox"
                        aria-label="Pilih rentang tanggal pesanan"
                        tabIndex={-1}
                        onKeyDown={handleListboxKeyDown}
                        className="absolute right-0 z-30 mt-1.5 flex min-w-full flex-col gap-0.5 rounded-lg border border-card-border bg-light-surface-container-lowest p-1.5 shadow-md focus:outline-none sm:min-w-52"
                    >
                        {dateOptions.map((option, index) => {
                            const isSelected = option.value === value;
                            const isActive = index === activeIndex;

                            return (
                                <button
                                    key={option.value}
                                    type="button"
                                    role="option"
                                    aria-selected={isSelected}
                                    tabIndex={-1}
                                    onMouseEnter={() => setActiveIndex(index)}
                                    onClick={() => selectOption(option)}
                                    className={cn(
                                        'duration-state-change flex w-full cursor-pointer items-center justify-between gap-2 rounded px-3 py-2 text-left font-body text-body-sm whitespace-nowrap transition-colors ease-state-change',
                                        isSelected
                                            ? 'bg-harvest-amber text-on-harvest-amber'
                                            : isActive
                                              ? 'bg-pale-cream text-warm-brown'
                                              : 'text-warm-brown',
                                    )}
                                >
                                    <span>{option.label}</span>
                                    {isSelected ? (
                                        <Check
                                            className="size-4 shrink-0"
                                            aria-hidden="true"
                                        />
                                    ) : null}
                                </button>
                            );
                        })}
                    </div>
                ) : null}
            </div>
        </div>
    );
}

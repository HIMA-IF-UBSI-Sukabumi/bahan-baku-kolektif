import { SlidersHorizontal, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { CategoryTreeItem } from '../types';

export interface FilterDraft {
    categories: string[];
    minPrice: string;
    maxPrice: string;
    shippingShares: number[];
    moqReached: boolean;
}

interface PoolFilterPanelProps {
    categories: CategoryTreeItem[];
    totalPools: number;
    draft: FilterDraft;
    onChangeDraft: (next: FilterDraft) => void;
    onApply: () => void;
    onReset: () => void;
    onCloseMobile?: () => void;
    variant: 'desktop' | 'mobile';
}

const SHIPPING_SHARE_OPTIONS = [0, 25, 50, 75, 100];

export function PoolFilterPanel({
    categories,
    totalPools,
    draft,
    onChangeDraft,
    onApply,
    onReset,
    onCloseMobile,
    variant,
}: PoolFilterPanelProps) {
    const toggleCategory = (categoryId: string): void => {
        const exists = draft.categories.includes(categoryId);
        const nextCategories = exists
            ? draft.categories.filter((id) => id !== categoryId)
            : [...draft.categories, categoryId];

        onChangeDraft({ ...draft, categories: nextCategories });
    };

    const toggleShippingShare = (share: number): void => {
        const exists = draft.shippingShares.includes(share);
        const nextShares = exists
            ? draft.shippingShares.filter((item) => item !== share)
            : [...draft.shippingShares, share];

        onChangeDraft({ ...draft, shippingShares: nextShares });
    };

    return (
        <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-card-border pb-3">
                <div className="flex items-center gap-2">
                    <SlidersHorizontal
                        className="size-4 text-warm-brown"
                        aria-hidden="true"
                    />
                    <h2 className="font-headline text-title-md text-warm-brown">
                        {variant === 'mobile' ? 'Filter Pool' : 'Filter'}
                    </h2>
                </div>

                {variant === 'mobile' && onCloseMobile ? (
                    <button
                        type="button"
                        onClick={onCloseMobile}
                        aria-label="Tutup filter"
                        className="cursor-pointer rounded p-1 text-warm-brown focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber"
                    >
                        <X className="size-4" aria-hidden="true" />
                    </button>
                ) : (
                    <span className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
                        {totalPools} pool
                    </span>
                )}
            </div>

            {categories.length > 0 ? (
                <>
                    <fieldset className="flex flex-col gap-2.5">
                        <legend className="mb-1 font-body text-label-lg text-warm-brown">
                            Kategori
                        </legend>

                        {categories.map((parent) => (
                            <div
                                key={parent.id}
                                className="flex flex-col gap-2"
                            >
                                <label className="flex cursor-pointer items-center gap-2.5">
                                    <input
                                        type="checkbox"
                                        checked={draft.categories.includes(
                                            parent.id,
                                        )}
                                        onChange={() =>
                                            toggleCategory(parent.id)
                                        }
                                        className="size-4 rounded-sm border-card-border text-harvest-amber focus:ring-harvest-amber"
                                    />
                                    <span className="font-body text-label-lg text-warm-brown">
                                        {parent.name}
                                    </span>
                                </label>

                                {parent.children.length > 0 ? (
                                    <div className="ml-2 flex flex-col gap-2 border-l border-card-border pl-6">
                                        {parent.children.map((child) => (
                                            <label
                                                key={child.id}
                                                className="flex cursor-pointer items-center gap-2.5"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={draft.categories.includes(
                                                        child.id,
                                                    )}
                                                    onChange={() =>
                                                        toggleCategory(child.id)
                                                    }
                                                    className="size-4 rounded-sm border-card-border text-harvest-amber focus:ring-harvest-amber"
                                                />
                                                <span className="font-body text-body-sm text-warm-brown">
                                                    {child.name}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                ) : null}
                            </div>
                        ))}
                    </fieldset>

                    <div className="border-t border-card-border" />
                </>
            ) : null}

            <div className="flex flex-col gap-2.5">
                <span className="font-body text-label-lg text-warm-brown">
                    Rentang Harga
                </span>
                <div className="grid grid-cols-2 gap-2">
                    <div>
                        <label
                            htmlFor={`${variant}-min-price`}
                            className="mb-1 block font-body text-label-sm text-light-on-surface-variant"
                        >
                            Minimum
                        </label>
                        <input
                            id={`${variant}-min-price`}
                            type="number"
                            min={0}
                            placeholder="Rp 0"
                            value={draft.minPrice}
                            onChange={(event) =>
                                onChangeDraft({
                                    ...draft,
                                    minPrice: event.target.value,
                                })
                            }
                            className="w-full rounded-sm border border-card-border bg-light-surface-container-lowest px-2.5 py-2 font-body text-body-sm text-warm-brown tabular-nums focus:border-harvest-amber focus:ring-2 focus:ring-harvest-amber focus:outline-none"
                        />
                    </div>
                    <div>
                        <label
                            htmlFor={`${variant}-max-price`}
                            className="mb-1 block font-body text-label-sm text-light-on-surface-variant"
                        >
                            Maksimum
                        </label>
                        <input
                            id={`${variant}-max-price`}
                            type="number"
                            min={0}
                            placeholder="Tanpa batas"
                            value={draft.maxPrice}
                            onChange={(event) =>
                                onChangeDraft({
                                    ...draft,
                                    maxPrice: event.target.value,
                                })
                            }
                            className="w-full rounded-sm border border-card-border bg-light-surface-container-lowest px-2.5 py-2 font-body text-body-sm text-warm-brown tabular-nums focus:border-harvest-amber focus:ring-2 focus:ring-harvest-amber focus:outline-none"
                        />
                    </div>
                </div>
            </div>

            <div className="border-t border-card-border" />

            <div className="flex flex-col gap-2.5">
                <span className="font-body text-label-lg text-warm-brown">
                    Ongkir ditanggung supplier
                </span>
                <div
                    className="flex flex-wrap gap-2"
                    role="group"
                    aria-label="Persentase ongkir ditanggung supplier"
                >
                    {SHIPPING_SHARE_OPTIONS.map((share) => {
                        const isSelected = draft.shippingShares.includes(share);

                        return (
                            <button
                                key={share}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() => toggleShippingShare(share)}
                                className={cn(
                                    'duration-state-change cursor-pointer rounded-full px-3 py-1.5 font-body text-label-sm transition-colors ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber',
                                    isSelected
                                        ? 'border-2 border-harvest-amber bg-pale-cream text-warm-brown'
                                        : 'border border-card-border bg-light-surface-container-lowest text-warm-brown hover:bg-pale-cream',
                                )}
                            >
                                {share}%
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="border-t border-card-border" />

            <div className="flex items-center justify-between gap-3">
                <label
                    htmlFor={`${variant}-moq-toggle`}
                    className="cursor-pointer font-body text-body-sm text-warm-brown"
                >
                    Hanya yang MOQ sudah tercapai
                </label>
                <button
                    id={`${variant}-moq-toggle`}
                    type="button"
                    role="switch"
                    aria-checked={draft.moqReached}
                    onClick={() =>
                        onChangeDraft({
                            ...draft,
                            moqReached: !draft.moqReached,
                        })
                    }
                    className={cn(
                        'duration-state-change relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber',
                        draft.moqReached
                            ? 'bg-harvest-amber'
                            : 'bg-light-secondary-container',
                    )}
                >
                    <span
                        className={cn(
                            'duration-state-change pointer-events-none inline-block size-5 rounded-full bg-light-surface-container-lowest shadow-sm transition-transform ease-state-change',
                            draft.moqReached
                                ? 'translate-x-5'
                                : 'translate-x-0',
                        )}
                    />
                </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                    type="button"
                    onClick={onApply}
                    className="duration-state-change cursor-pointer rounded bg-harvest-amber px-4 py-2.5 font-body text-label-lg text-on-harvest-amber transition-colors ease-state-change hover:bg-amber-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber"
                >
                    Terapkan
                </button>
                <button
                    type="button"
                    onClick={onReset}
                    className="duration-state-change cursor-pointer rounded border border-card-border bg-light-surface-container-lowest px-4 py-2.5 font-body text-label-lg text-warm-brown transition-colors ease-state-change hover:bg-pale-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber"
                >
                    Reset
                </button>
            </div>
        </div>
    );
}

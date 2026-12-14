import { type KeyboardEvent, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import type { PoolDetailProps } from '../types';
import { PoolDescriptionPanel } from './pool-description-panel';
import { PoolReviewsPanel } from './pool-reviews-panel';
import { PoolRulesPanel } from './pool-rules-panel';
import { PoolShippingPanel } from './pool-shipping-panel';

type TabKey = 'deskripsi' | 'ongkir' | 'ulasan' | 'aturan';

const tabs: { key: TabKey; label: string; desktopOnly: boolean }[] = [
    { key: 'deskripsi', label: 'Deskripsi', desktopOnly: false },
    { key: 'ongkir', label: 'Skema Ongkir', desktopOnly: false },
    { key: 'ulasan', label: 'Ulasan Produk', desktopOnly: true },
    { key: 'aturan', label: 'Aturan Pool', desktopOnly: true },
];

interface PoolTabsProps {
    detail: PoolDetailProps;
}

export function PoolTabs({ detail }: PoolTabsProps) {
    const [activeTab, setActiveTab] = useState<TabKey>('deskripsi');
    const buttonRefs = useRef<Partial<Record<TabKey, HTMLButtonElement | null>>>(
        {},
    );

    const handleKeyDown = (
        event: KeyboardEvent<HTMLButtonElement>,
        currentKey: TabKey,
    ): void => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
            return;
        }

        event.preventDefault();

        const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
        const visibleTabs = tabs.filter(
            (tab) => !tab.desktopOnly || isDesktop,
        );
        const currentIndex = visibleTabs.findIndex(
            (tab) => tab.key === currentKey,
        );
        const direction = event.key === 'ArrowRight' ? 1 : -1;
        const nextIndex =
            (currentIndex + direction + visibleTabs.length) %
            visibleTabs.length;
        const nextTab = visibleTabs[nextIndex];

        buttonRefs.current[nextTab.key]?.focus();
    };

    return (
        <section className="overflow-hidden rounded-lg border border-card-border bg-light-surface-container-lowest shadow-sm">
            <div
                role="tablist"
                aria-label="Detail Informasi Pool"
                className="grid grid-cols-2 gap-2 border-b border-card-border bg-pale-cream px-4 pt-3 lg:flex lg:flex-wrap"
            >
                {tabs.map((tab) => {
                    const isActive = activeTab === tab.key;

                    return (
                        <button
                            key={tab.key}
                            ref={(element) => {
                                buttonRefs.current[tab.key] = element;
                            }}
                            id={`tab-${tab.key}`}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            aria-controls={`tabpanel-${tab.key}`}
                            tabIndex={isActive ? 0 : -1}
                            onClick={() => setActiveTab(tab.key)}
                            onKeyDown={(event) =>
                                handleKeyDown(event, tab.key)
                            }
                            className={cn(
                                'inline-flex cursor-pointer items-center justify-center border-b-2 px-4 py-2.5 font-body text-label-lg transition-colors duration-state-change ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber',
                                isActive
                                    ? 'border-harvest-amber text-warm-brown'
                                    : 'border-transparent text-light-on-surface-variant hover:text-warm-brown',
                                tab.desktopOnly && 'hidden lg:inline-flex',
                            )}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            <div className="p-6">
                <div
                    id="tabpanel-deskripsi"
                    role="tabpanel"
                    aria-labelledby="tab-deskripsi"
                    hidden={activeTab !== 'deskripsi'}
                >
                    <PoolDescriptionPanel
                        pool={detail.pool}
                        category={detail.category}
                        purchase={detail.purchase}
                    />
                </div>

                <div
                    id="tabpanel-ongkir"
                    role="tabpanel"
                    aria-labelledby="tab-ongkir"
                    hidden={activeTab !== 'ongkir'}
                >
                    <PoolShippingPanel
                        shippingSharePercent={
                            detail.price.shippingSharePercent
                        }
                    />
                </div>

                <div
                    id="tabpanel-ulasan"
                    role="tabpanel"
                    aria-labelledby="tab-ulasan"
                    hidden={activeTab !== 'ulasan'}
                >
                    <PoolReviewsPanel reviews={detail.reviews} />
                </div>

                <div
                    id="tabpanel-aturan"
                    role="tabpanel"
                    aria-labelledby="tab-aturan"
                    hidden={activeTab !== 'aturan'}
                >
                    <PoolRulesPanel />
                </div>
            </div>
        </section>
    );
}

import { StatCard } from '@/components/stat-card';
import { statIcons } from '../dashboard-icons';
import type { StatCardData } from '../dashboard.types';

interface MetricCardsProps {
    cards: StatCardData[];
}

export function MetricCards({ cards }: MetricCardsProps) {
    return (
        <section
            aria-label="Metrik Utama Platform"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
            {cards.map(({ iconKey, ...card }) => (
                <StatCard
                    key={card.title}
                    {...card}
                    icon={statIcons[iconKey]}
                />
            ))}
        </section>
    );
}

import { useEffect, useState } from 'react';

function getRemainingMs(deadline: string | null): number {
    if (!deadline) {
        return 0;
    }

    const target = new Date(deadline).getTime();

    if (Number.isNaN(target)) {
        return 0;
    }

    return Math.max(0, target - Date.now());
}

export function useCountdown(deadline: string | null): number {
    const [remainingMs, setRemainingMs] = useState(() =>
        getRemainingMs(deadline),
    );

    useEffect(() => {
        setRemainingMs(getRemainingMs(deadline));

        if (!deadline) {
            return;
        }

        const interval = window.setInterval(() => {
            setRemainingMs(getRemainingMs(deadline));
        }, 1000);

        return () => window.clearInterval(interval);
    }, [deadline]);

    return remainingMs;
}

export function formatRemainingTime(remainingMs: number): string {
    if (remainingMs <= 0) {
        return 'Waktu habis';
    }

    const totalSeconds = Math.floor(remainingMs / 1000);
    const totalHours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (totalHours >= 48) {
        return `${Math.floor(totalHours / 24)} hari`;
    }

    if (totalHours > 0) {
        return `${totalHours} jam`;
    }

    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function formatCountdownLabel(remainingMs: number): string {
    if (remainingMs <= 0) {
        return 'Waktu habis';
    }

    const totalSeconds = Math.floor(remainingMs / 1000);
    const totalHours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (totalHours >= 24) {
        const days = Math.floor(totalHours / 24);
        const hours = totalHours % 24;

        return hours > 0 ? `${days} hari ${hours} jam` : `${days} hari`;
    }

    if (totalHours >= 1) {
        return minutes > 0
            ? `${totalHours} jam ${minutes} menit`
            : `${totalHours} jam`;
    }

    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

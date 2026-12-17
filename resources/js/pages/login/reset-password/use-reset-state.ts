import { useEffect, useState } from 'react';

export interface ResetState {
    token: string;
    email: string;
    expiresAt: string;
}

const TOKEN_KEY = 'password_reset_token';
const EMAIL_KEY = 'password_reset_email';
const EXPIRES_KEY = 'password_reset_expires_at';

export function saveResetState(state: ResetState): void {
    sessionStorage.setItem(TOKEN_KEY, state.token);
    sessionStorage.setItem(EMAIL_KEY, state.email);
    sessionStorage.setItem(EXPIRES_KEY, state.expiresAt);
}

export function readResetState(): ResetState | null {
    const token = sessionStorage.getItem(TOKEN_KEY);
    const email = sessionStorage.getItem(EMAIL_KEY);
    const expiresAt = sessionStorage.getItem(EXPIRES_KEY);

    if (!token || !email || !expiresAt) {
        return null;
    }

    return { token, email, expiresAt };
}

export function clearResetState(): void {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(EMAIL_KEY);
    sessionStorage.removeItem(EXPIRES_KEY);
}

export function isExpired(
    expiresAt: string,
    now: number = Date.now(),
): boolean {
    const timestamp = new Date(expiresAt).getTime();

    return !Number.isFinite(timestamp) || timestamp <= now;
}

function pad(value: number): string {
    return String(value).padStart(2, '0');
}

export function formatRemaining(
    expiresAt: string | null,
    now: number = Date.now(),
): string {
    if (!expiresAt) {
        return '00:00';
    }

    const timestamp = new Date(expiresAt).getTime();

    if (!Number.isFinite(timestamp)) {
        return '00:00';
    }

    const remaining = Math.max(0, timestamp - now);
    const totalSeconds = Math.floor(remaining / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${pad(minutes)}:${pad(seconds)}`;
}

export function useResetCountdown(expiresAt: string | null) {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), 1000);

        return () => window.clearInterval(timer);
    }, []);

    const expired = expiresAt === null || isExpired(expiresAt, now);

    return {
        now,
        expired,
        remaining: formatRemaining(expiresAt, now),
    };
}

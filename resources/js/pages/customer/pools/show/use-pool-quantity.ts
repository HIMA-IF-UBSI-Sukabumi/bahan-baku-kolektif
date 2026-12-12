import { useEffect, useState } from 'react';

export interface PoolQuantityState {
    quantity: number;
    setQuantity: (value: number) => void;
    increment: () => void;
    decrement: () => void;
    subtotal: number;
    canAdjust: boolean;
}

export function usePoolQuantity(
    maxOrderable: number,
    unitPrice: number,
): PoolQuantityState {
    const safeMax = Math.max(0, maxOrderable);
    const [quantity, setQuantityState] = useState(() =>
        Math.min(5, safeMax),
    );

    useEffect(() => {
        setQuantityState((current) => Math.min(current, safeMax));
    }, [safeMax]);

    const setQuantity = (value: number): void => {
        if (!Number.isFinite(value)) {
            setQuantityState(0);

            return;
        }

        setQuantityState(
            Math.min(safeMax, Math.max(0, Math.trunc(value))),
        );
    };

    const increment = (): void => setQuantity(quantity + 1);
    const decrement = (): void => setQuantity(quantity - 1);

    return {
        quantity,
        setQuantity,
        increment,
        decrement,
        subtotal: quantity * unitPrice,
        canAdjust: safeMax > 0,
    };
}

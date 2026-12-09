import { Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface UserSearchProps {
    initialValue: string;
    onSearch: (value: string) => void;
}

const DEBOUNCE_MS = 300;

export function UserSearch({ initialValue, onSearch }: UserSearchProps) {
    const [value, setValue] = useState(initialValue);
    const onSearchRef = useRef(onSearch);

    // Keep the callback current without making it an effect dependency: a
    // pending timer must fire with the *latest* filter state, otherwise typing
    // then clicking a role tab lets the stale timer overwrite the new role.
    useEffect(() => {
        onSearchRef.current = onSearch;
    }, [onSearch]);

    useEffect(() => {
        setValue(initialValue);
    }, [initialValue]);

    useEffect(() => {
        const trimmed = value.trim();

        if (trimmed === initialValue) {
            return;
        }

        const timer = window.setTimeout(
            () => onSearchRef.current(trimmed),
            DEBOUNCE_MS,
        );

        return () => window.clearTimeout(timer);
    }, [value, initialValue]);

    return (
        <div className="relative">
            <Search
                size={18}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-medium-brown"
            />
            <input
                type="search"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                aria-label="Cari pengguna"
                placeholder="Cari nama, username, email..."
                className="w-full rounded border border-card-border bg-light-surface-container-lowest py-2 pr-3 pl-9 font-body text-body-sm text-warm-brown placeholder:text-medium-brown/70 focus:border-harvest-amber focus:ring-2 focus:ring-harvest-amber/20 focus:outline-none sm:w-64"
            />
        </div>
    );
}

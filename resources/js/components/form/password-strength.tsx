import { useMemo } from 'react';

export function PasswordStrength({ password }: { password: string }) {
    const score = useMemo(() => {
        let value = 0;

        if (password.length >= 8) {
            value += 1;
        }
        if (/[A-Z]/.test(password)) {
            value += 1;
        }
        if (/[0-9]/.test(password)) {
            value += 1;
        }
        if (/[^A-Za-z0-9]/.test(password)) {
            value += 1;
        }

        return value;
    }, [password]);

    const label = ['Lemah', 'Lemah', 'Sedang', 'Kuat', 'Sangat Kuat'][score];
    const barColor =
        score <= 1
            ? 'bg-danger-red'
            : score === 2
              ? 'bg-warning-amber'
              : 'bg-savings-green';

    return (
        <div className="flex flex-col gap-1 pt-0.5">
            <div className="grid grid-cols-4 gap-1">
                {[0, 1, 2, 3].map((index) => (
                    <div
                        key={index}
                        className={`h-1.5 rounded-full ${
                            index < score
                                ? barColor
                                : 'bg-light-surface-container'
                        }`}
                    />
                ))}
            </div>
            <span className="font-body text-label-sm text-light-on-surface-variant">
                Kekuatan: {label}
            </span>
        </div>
    );
}

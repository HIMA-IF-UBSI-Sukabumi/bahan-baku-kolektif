const SIZE = 21;
const MODULE = 8;

function isFinderModule(x: number, y: number): boolean | null {
    const finders: Array<[number, number]> = [
        [0, 0],
        [SIZE - 7, 0],
        [0, SIZE - 7],
    ];

    for (const [originX, originY] of finders) {
        if (
            x >= originX &&
            x < originX + 7 &&
            y >= originY &&
            y < originY + 7
        ) {
            const localX = x - originX;
            const localY = y - originY;

            return (
                localX === 0 ||
                localX === 6 ||
                localY === 0 ||
                localY === 6 ||
                (localX >= 2 && localX <= 4 && localY >= 2 && localY <= 4)
            );
        }
    }

    return null;
}

export function PaymentQrisBox() {
    const modules: Array<{ x: number; y: number }> = [];

    for (let y = 0; y < SIZE; y += 1) {
        for (let x = 0; x < SIZE; x += 1) {
            const finder = isFinderModule(x, y);
            const filled = finder ?? (x * 7 + y * 11 + x * y) % 3 === 0;

            if (filled) {
                modules.push({ x, y });
            }
        }
    }

    return (
        <section className="flex flex-col items-center gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 sm:p-6">
            <h2 className="font-headline text-title-md text-warm-brown">
                Scan QRIS
            </h2>

            <div className="rounded-md border border-card-border bg-white p-3">
                <svg
                    role="img"
                    aria-label="Kode QR simulasi"
                    viewBox={`0 0 ${SIZE * MODULE} ${SIZE * MODULE}`}
                    className="size-48 sm:size-56"
                >
                    <rect
                        width={SIZE * MODULE}
                        height={SIZE * MODULE}
                        fill="#ffffff"
                    />
                    {modules.map(({ x, y }) => (
                        <rect
                            key={`${x}-${y}`}
                            x={x * MODULE}
                            y={y * MODULE}
                            width={MODULE}
                            height={MODULE}
                            fill="#78350f"
                        />
                    ))}
                </svg>
            </div>

            <p className="font-body text-label-sm text-light-on-surface-variant">
                QR simulasi. Tidak perlu dipindai.
            </p>
        </section>
    );
}

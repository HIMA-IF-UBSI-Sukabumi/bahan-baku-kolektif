import { Package } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import type { PoolDetailImage } from '../types';

interface PoolGalleryProps {
    images: PoolDetailImage[];
    title: string;
}

export function PoolGallery({ images, title }: PoolGalleryProps) {
    const [activeIndex, setActiveIndex] = useState(0);
    const thumbnails = images.slice(0, 4);
    const activeImage = images[activeIndex] ?? images[0];

    return (
        <section
            aria-label="Galeri Produk"
            className="flex flex-col gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm"
        >
            <div className="relative h-52 overflow-hidden rounded-md bg-pale-cream lg:h-80">
                {activeImage ? (
                    <img
                        src={activeImage.url}
                        alt={activeImage.alt || title}
                        className="h-full w-full object-cover"
                    />
                ) : (
                    <div className="flex h-full w-full items-center justify-center text-light-on-surface-variant/60">
                        <Package className="size-12" aria-hidden="true" />
                    </div>
                )}
            </div>

            {thumbnails.length > 0 ? (
                <div className="grid grid-cols-4 gap-2 lg:gap-3">
                    {thumbnails.map((image, index) => (
                        <button
                            key={image.id}
                            type="button"
                            onClick={() => setActiveIndex(index)}
                            aria-label={`Tampilkan gambar ${index + 1}`}
                            aria-pressed={activeIndex === index}
                            className={cn(
                                'duration-state-change h-14 overflow-hidden rounded transition-colors ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber lg:h-20',
                                activeIndex === index
                                    ? 'border-2 border-harvest-amber'
                                    : 'border border-card-border',
                            )}
                        >
                            <img
                                src={image.url}
                                alt={image.alt || title}
                                className="h-full w-full object-cover"
                            />
                        </button>
                    ))}
                </div>
            ) : null}
        </section>
    );
}

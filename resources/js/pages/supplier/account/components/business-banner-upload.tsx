import { router } from '@inertiajs/react';
import { Camera, ImageIcon } from 'lucide-react';
import { type ChangeEvent, useEffect, useRef, useState } from 'react';
import { update as updateBannerRoute } from '@/routes/supplier/profile/banner';

interface BusinessBannerUploadProps {
    bannerUrl: string | null;
    businessName: string;
}

const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
const maxBytes = 10 * 1024 * 1024;

export function BusinessBannerUpload({
    bannerUrl,
    businessName,
}: BusinessBannerUploadProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>): void => {
        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        if (!allowedTypes.includes(file.type)) {
            setError('Banner harus berformat JPG, PNG, atau WEBP.');
            event.target.value = '';
            return;
        }

        if (file.size > maxBytes) {
            setError('Ukuran banner maksimal 10 MB.');
            event.target.value = '';
            return;
        }

        setError(null);
        setPreviewUrl(URL.createObjectURL(file));

        router.post(
            updateBannerRoute.url(),
            { banner: file },
            {
                forceFormData: true,
                preserveScroll: true,
                onStart: () => setProcessing(true),
                onFinish: () => {
                    setProcessing(false);
                    setPreviewUrl(null);

                    if (inputRef.current) {
                        inputRef.current.value = '';
                    }
                },
            },
        );
    };

    const imageUrl = previewUrl ?? bannerUrl;

    return (
        <div className="flex flex-col gap-2">
            <div className="flex justify-end">
                <input
                    ref={inputRef}
                    type="file"
                    accept={allowedTypes.join(',')}
                    onChange={handleFileChange}
                    className="hidden"
                    aria-label="Pilih banner profil bisnis"
                />
                <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    disabled={processing}
                    className="inline-flex cursor-pointer items-center gap-2 rounded border border-card-border bg-pale-cream px-4 py-2.5 font-body text-label-lg text-warm-brown transition-colors hover:bg-warm-cream disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <Camera className="size-4" aria-hidden="true" />
                    <span>{processing ? 'Mengunggah...' : 'Ganti Foto'}</span>
                </button>
            </div>

            <div className="overflow-hidden rounded-lg border border-card-border bg-light-surface-container-lowest">
                {imageUrl ? (
                    <img
                        src={imageUrl}
                        alt={`Banner ${businessName}`}
                        className="h-40 w-full object-contain bg-pale-cream sm:h-52"
                    />
                ) : (
                    <div className="flex h-40 w-full items-center justify-center bg-pale-cream text-medium-brown sm:h-52">
                        <ImageIcon className="size-8" aria-hidden="true" />
                    </div>
                )}
                <div className="border-t border-card-border p-4">
                    <h2 className="font-headline text-title-md text-warm-brown sm:text-title-lg">
                        {businessName}
                    </h2>
                </div>
            </div>

            {error ? (
                <p
                    role="alert"
                    className="font-body text-label-sm text-danger-red"
                >
                    {error}
                </p>
            ) : null}
        </div>
    );
}

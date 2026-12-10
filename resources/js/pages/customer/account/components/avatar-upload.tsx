import { router } from '@inertiajs/react';
import { Camera } from 'lucide-react';
import {
    type ChangeEvent,
    useEffect,
    useRef,
    useState,
} from 'react';
import { update as updatePhotoRoute } from '@/routes/customer/account/photo';

interface AvatarUploadProps {
    avatarUrl: string | null;
    name: string;
    joinedLabel: string | null;
}

function getInitials(value: string): string {
    return value
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('');
}

export function AvatarUpload({
    avatarUrl,
    name,
    joinedLabel,
}: AvatarUploadProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [processing, setProcessing] = useState(false);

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

        setPreviewUrl(URL.createObjectURL(file));

        router.post(
            updatePhotoRoute.url(),
            { photo: file },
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

    const imageUrl = previewUrl ?? avatarUrl;

    return (
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-card-border pb-5">
            <div className="flex min-w-0 items-center gap-4">
                {imageUrl ? (
                    <img
                        src={imageUrl}
                        alt={name}
                        className="size-16 shrink-0 rounded-full border-2 border-card-border object-cover sm:size-20"
                    />
                ) : (
                    <span className="flex size-16 shrink-0 items-center justify-center rounded-full border-2 border-card-border bg-light-primary-container font-headline text-title-lg text-warm-brown sm:size-20">
                        {getInitials(name)}
                    </span>
                )}

                <div className="flex min-w-0 flex-col gap-1">
                    <h2 className="truncate font-headline text-title-md text-warm-brown sm:text-title-lg">
                        {name}
                    </h2>
                    {joinedLabel ? (
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                            {joinedLabel}
                        </p>
                    ) : null}
                </div>
            </div>

            <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
                aria-label="Pilih foto profil"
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
    );
}

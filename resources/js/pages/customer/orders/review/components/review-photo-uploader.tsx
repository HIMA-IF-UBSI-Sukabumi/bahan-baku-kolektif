import { Camera, X } from 'lucide-react';
import {
    type ChangeEvent,
    type RefObject,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import { FieldError } from '@/components/form/field-error';

interface ReviewPhotoUploaderProps {
    images: File[];
    onChange: (images: File[]) => void;
    maxImages: number;
    error?: string;
    inputRef?: RefObject<HTMLInputElement | null>;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export function ReviewPhotoUploader({
    images,
    onChange,
    maxImages,
    error,
    inputRef,
}: ReviewPhotoUploaderProps) {
    const localInputRef = useRef<HTMLInputElement | null>(null);
    const ref = inputRef ?? localInputRef;
    const [clientError, setClientError] = useState<string | null>(null);
    const previews = useMemo(
        () => images.map((image) => URL.createObjectURL(image)),
        [images],
    );

    useEffect(() => {
        return () => {
            previews.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [previews]);

    const handleFiles = (event: ChangeEvent<HTMLInputElement>): void => {
        const selected = Array.from(event.target.files ?? []);
        event.target.value = '';
        setClientError(null);

        if (selected.length === 0) {
            return;
        }

        const remaining = Math.max(0, maxImages - images.length);

        if (remaining === 0) {
            setClientError(`Maksimal ${maxImages} foto.`);
            return;
        }

        const valid: File[] = [];
        let nextError: string | null = null;

        for (const file of selected) {
            if (!ACCEPTED_TYPES.includes(file.type)) {
                nextError = 'Foto harus berformat JPG, PNG, atau WEBP.';
                continue;
            }

            if (file.size > MAX_FILE_SIZE) {
                nextError = 'Ukuran setiap foto maksimal 5 MB.';
                continue;
            }

            if (valid.length >= remaining) {
                nextError = `Maksimal ${maxImages} foto.`;
                continue;
            }

            valid.push(file);
        }

        setClientError(nextError);

        if (valid.length > 0) {
            onChange([...images, ...valid]);
        }
    };

    const removeAt = (index: number): void => {
        setClientError(null);
        onChange(images.filter((_, current) => current !== index));
    };

    return (
        <div className="flex flex-col gap-2">
            <span className="font-headline text-title-md text-warm-brown">
                Foto Produk (Maksimal {maxImages})
            </span>

            <label
                htmlFor="review-photo-input"
                className="duration-state-change flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-card-border bg-pale-cream p-4 text-center transition-colors ease-state-change hover:border-harvest-amber sm:p-6"
            >
                <span className="flex size-10 items-center justify-center rounded-full border border-card-border bg-light-surface-container-lowest text-warm-brown sm:size-11">
                    <Camera className="size-5" aria-hidden="true" />
                </span>
                <span className="font-body text-label-lg text-warm-brown">
                    Tarik &amp; lepas foto di sini, atau klik untuk memilih file
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                    Opsional. JPG, PNG, atau WEBP, maksimal 5 MB per foto.
                </span>
                <input
                    ref={ref}
                    id="review-photo-input"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    className="sr-only"
                    onChange={handleFiles}
                />
            </label>

            <div className="flex items-center justify-between gap-2">
                <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    {images.length} / {maxImages} foto
                </span>
            </div>

            {previews.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                    {previews.map((preview, index) => (
                        <div key={preview} className="relative size-14">
                            <img
                                src={preview}
                                alt={`Foto ulasan ${index + 1}`}
                                className="size-14 rounded border border-card-border object-cover"
                            />
                            <button
                                type="button"
                                aria-label={`Hapus foto ${index + 1}`}
                                onClick={() => removeAt(index)}
                                className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-warm-brown text-on-warm-brown transition-colors hover:bg-amber-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber"
                            >
                                <X className="size-3.5" aria-hidden="true" />
                            </button>
                        </div>
                    ))}
                </div>
            ) : null}

            <FieldError
                id="review-images-error"
                message={clientError ?? error}
            />
        </div>
    );
}

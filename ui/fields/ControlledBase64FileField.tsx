'use client'
import { useRef, useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { FileUp, X } from 'lucide-react';
import { convertBase64 } from '@/next_utils/helpers';
import { IconButton } from '@/next_utils/ui/components/Button';

export function ControlledBase64FileField({ name, label, acceptedFileTypes, buttonTitle }: {
    name: string,
    label: string,
    acceptedFileTypes: string,
    buttonTitle?: string,
}) {
    const t = useTranslations('ui');
    const { setValue } = useFormContext();
    const [fileName, setFileName] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) {
            return;
        }
        setValue(name, await convertBase64(file));
        setFileName(file.name);
    };

    const clear = () => {
        setValue(name, null);
        setFileName('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">{label}</span>
            <input type="file" accept={acceptedFileTypes} className="hidden" ref={fileInputRef} onChange={handleFileUpload} />
            {fileName ? (
                <div className="flex items-center gap-2 rounded-lg border bg-muted/50 py-1 pr-1 pl-3 text-sm">
                    <FileUp className="size-4 text-muted-foreground" />
                    <span className="min-w-0 flex-1 truncate">{fileName}</span>
                    <IconButton size="sm" aria-label={t('remove')} onClick={clear}><X /></IconButton>
                </div>
            ) : (
                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-dashed border-input px-4 py-6 text-sm text-muted-foreground transition-colors hover:border-ring hover:bg-accent/50 hover:text-foreground"
                >
                    <FileUp className="size-5" />
                    {buttonTitle || t('choose_file')}
                </button>
            )}
        </div>
    );
}

import { notFound } from 'next/navigation';
import { UiKitShowcase } from '@/next_utils/ui/UiKitShowcase';

export function UiKitPage() {
    if (process.env.NODE_ENV === 'production') {
        notFound();
    }
    return <UiKitShowcase />;
}

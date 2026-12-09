import { metadataContenu, PageContenu } from '@/components/PageContenu';

export function generateMetadata() {
    return metadataContenu('faq');
}

export default function Page() {
    return <PageContenu nom="faq" />;
}

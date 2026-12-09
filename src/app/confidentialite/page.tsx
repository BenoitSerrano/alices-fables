import { metadataContenu, PageContenu } from '@/components/PageContenu';

export function generateMetadata() {
    return metadataContenu('confidentialite');
}

export default function Page() {
    return <PageContenu nom="confidentialite" />;
}

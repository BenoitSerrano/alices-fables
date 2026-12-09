import { metadataContenu, PageContenu } from '@/components/PageContenu';

export function generateMetadata() {
    return metadataContenu('a-propos');
}

export default function Page() {
    return <PageContenu nom="a-propos" />;
}

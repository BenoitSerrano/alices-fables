import { metadataContenu, PageContenu } from '@/components/PageContenu';

export function generateMetadata() {
    return metadataContenu('mentions-legales');
}

export default function Page() {
    return <PageContenu nom="mentions-legales" />;
}

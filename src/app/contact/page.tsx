import { metadataContenu, PageContenu } from '@/components/PageContenu';

export function generateMetadata() {
    return metadataContenu('contact');
}

export default function Page() {
    return <PageContenu nom="contact" />;
}

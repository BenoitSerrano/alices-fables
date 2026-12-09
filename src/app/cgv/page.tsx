import { metadataContenu, PageContenu } from '@/components/PageContenu';

export function generateMetadata() {
    return metadataContenu('cgv');
}

export default function Page() {
    return <PageContenu nom="cgv" />;
}

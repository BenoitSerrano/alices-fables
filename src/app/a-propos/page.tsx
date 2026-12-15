import { metadataContenu, PageContenu } from '@/components/PageContenu';
import { PortraitClinDoeil } from '@/components/PortraitClinDoeil';

export function generateMetadata() {
    return metadataContenu('a-propos');
}

export default function Page() {
    return <PageContenu nom="a-propos" apresTitre={<PortraitClinDoeil />} />;
}

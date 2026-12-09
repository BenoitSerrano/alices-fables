import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Boutique } from '@/components/Boutique';
import { CATEGORIES, CATEGORIE_LABELS, categorieType } from '@/lib/catalogue/types';

type propsType = { params: Promise<{ categorie: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
    return CATEGORIES.map((categorie) => ({ categorie }));
}

export async function generateMetadata(props: propsType): Promise<Metadata> {
    const { categorie } = await props.params;
    return { title: CATEGORIE_LABELS[categorie as categorieType] ?? 'Boutique' };
}

export default async function PageCategorie(props: propsType) {
    const { categorie } = await props.params;
    if (!(CATEGORIES as readonly string[]).includes(categorie)) {
        notFound();
    }
    return <Boutique categorie={categorie as categorieType} />;
}

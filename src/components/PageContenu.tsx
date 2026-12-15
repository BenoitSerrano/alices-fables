import type { ReactNode } from 'react';
import { lireContenu } from '@/lib/contenu';
import styles from './PageContenu.module.css';

// `apresTitre` : élément affiché à la suite du titre (ex. portrait d'Alice).
async function PageContenu(props: { nom: string; apresTitre?: ReactNode }) {
    const contenu = await lireContenu(props.nom);
    return (
        <div className={`conteneur ${styles.page}`}>
            <h1>
                {contenu.titre}
                {props.apresTitre && <> {props.apresTitre}</>}
            </h1>
            <div className="prose" dangerouslySetInnerHTML={{ __html: contenu.html }} />
        </div>
    );
}

async function metadataContenu(nom: string) {
    const contenu = await lireContenu(nom);
    return { title: contenu.titre, description: contenu.description };
}

export { PageContenu, metadataContenu };

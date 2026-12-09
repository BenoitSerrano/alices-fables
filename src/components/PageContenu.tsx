import { lireContenu } from '@/lib/contenu';
import { Lavis } from './Decor';
import styles from './PageContenu.module.css';

async function PageContenu(props: { nom: string }) {
    const contenu = await lireContenu(props.nom);
    return (
        <div className={`conteneur ${styles.page}`}>
            <Lavis couleur="sauge" className={styles.lavis} graine={props.nom.length} />
            <h1>{contenu.titre}</h1>
            <div className="prose" dangerouslySetInnerHTML={{ __html: contenu.html }} />
        </div>
    );
}

async function metadataContenu(nom: string) {
    const contenu = await lireContenu(nom);
    return { title: contenu.titre, description: contenu.description };
}

export { PageContenu, metadataContenu };

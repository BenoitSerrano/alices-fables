import Image from 'next/image';
import styles from './PortraitClinDoeil.module.css';

// Portrait d'Alice qui fait un clin d'œil, à placer dans un titre (taille relative au texte).
function PortraitClinDoeil() {
    return (
        <Image
            src="/alice-clin-doeil.png"
            alt=""
            width={256}
            height={256}
            className={styles.portrait}
        />
    );
}

export { PortraitClinDoeil };

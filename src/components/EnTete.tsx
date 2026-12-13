import Image from 'next/image';
import Link from 'next/link';
import { SITE } from '@/lib/site';
import { LienPanier } from './LienPanier';
import { Navigation } from './Navigation';
import styles from './EnTete.module.css';

function EnTete() {
    return (
        <header className={styles.entete}>
            <p className={styles.bandeau}>{SITE.bandeau}</p>
            <div className={`conteneur ${styles.barre}`}>
                <Link href="/" className={styles.logo} aria-label={`${SITE.nom}, accueil`}>
                    <Image
                        src="/alice.png"
                        alt=""
                        width={256}
                        height={256}
                        priority
                        className={styles.logoPortrait}
                    />
                    <span>{SITE.nom}</span>
                </Link>
                <Navigation />
                <LienPanier />
            </div>
        </header>
    );
}

export { EnTete };

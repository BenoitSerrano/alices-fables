import Link from 'next/link';
import { SITE } from '@/lib/site';
import { Feuille, Vague } from './Decor';
import styles from './PiedDePage.module.css';

function PiedDePage() {
    return (
        <footer className={styles.pied}>
            <Vague className={styles.vague} couleur="sable" />
            <div className={`conteneur ${styles.grille}`}>
                <div>
                    <p className={styles.nom}>
                        <Feuille
                            forme="chene"
                            couleur="brique"
                            className={styles.feuille}
                            rotation={20}
                        />
                        {SITE.nom}
                    </p>
                    <p className={styles.texte}>
                        Illustré, imprimé et emballé avec soin en France.
                        <br />
                        <a href={`mailto:${SITE.emailContact}`}>{SITE.emailContact}</a>
                    </p>
                </div>
                <div>
                    <h2 className={styles.titre}>Me suivre</h2>
                    <ul className={styles.liste}>
                        <li>
                            <a href={SITE.liens.instagram} target="_blank" rel="noopener">
                                Instagram
                            </a>
                        </li>
                        <li>
                            <a href={SITE.liens.tiktok} target="_blank" rel="noopener">
                                TikTok
                            </a>
                        </li>
                        <li>
                            <a href={SITE.liens.etsy} target="_blank" rel="noopener">
                                Ma boutique Etsy
                            </a>
                        </li>
                        <li>
                            <a href={SITE.liens.mailClub} target="_blank" rel="noopener">
                                Mail Club (Patreon)
                            </a>
                        </li>
                    </ul>
                </div>
                <div>
                    <h2 className={styles.titre}>Infos pratiques</h2>
                    <ul className={styles.liste}>
                        <li>
                            <Link href="/faq">FAQ & livraison</Link>
                        </li>
                        <li>
                            <Link href="/cgv">Conditions générales de vente</Link>
                        </li>
                        <li>
                            <Link href="/mentions-legales">Mentions légales</Link>
                        </li>
                        <li>
                            <Link href="/confidentialite">Données personnelles</Link>
                        </li>
                    </ul>
                </div>
            </div>
            <p className={styles.copyright}>
                © {new Date().getFullYear()} {SITE.nom} · Toutes les illustrations sont la propriété
                d’Alice et ne peuvent être reproduites sans son accord.
            </p>
        </footer>
    );
}

export { PiedDePage };

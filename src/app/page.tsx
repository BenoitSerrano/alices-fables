import Image from 'next/image';
import Link from 'next/link';
import { GrilleProduits } from '@/components/CarteProduit';
import { Feuille, Lavis, Lune } from '@/components/Decor';
import { PortraitClinDoeil } from '@/components/PortraitClinDoeil';
import { listerNouveautes } from '@/lib/catalogue/catalogue';
import { decrireContenuMailClub, SITE } from '@/lib/site';
import styles from './page.module.css';

export default async function Accueil() {
    const nouveautes = await listerNouveautes(8);

    return (
        <>
            <section className={`conteneur ${styles.hero}`}>
                <div className={styles.heroTexte}>
                    <h1>
                        Bienvenue dans <span className={styles.souligne}>mon univers</span>
                    </h1>
                    <p className={styles.intro}>
                        Ici, je dessine ce que j’aime : des animaux, des forêts, des livres et
                        quelques créatures fantastiques. Retrouvez mes illustrations sur des
                        stickers, des marque-pages et des prints à collectionner ou à offrir.
                    </p>
                    <div className={styles.actions}>
                        <Link href="/boutique" className="bouton">
                            Entrer dans la boutique
                        </Link>
                        <Link href="/a-propos" className="bouton bouton-secondaire">
                            Qui est Alice ?
                        </Link>
                    </div>
                </div>
                <div className={styles.heroImage}>
                    <Lune className={styles.lune} />
                    <Feuille
                        forme="erable"
                        couleur="terracotta"
                        className={styles.feuille1}
                        rotation={-25}
                    />
                    <Feuille
                        forme="chene"
                        couleur="brique"
                        className={styles.feuille2}
                        rotation={30}
                    />
                    <Feuille
                        forme="simple"
                        couleur="sable"
                        className={styles.feuille3}
                        rotation={70}
                    />
                    <div className={styles.polaroid}>
                        <Image
                            src="/maquette/aquarelle-chateau-dragon.png"
                            alt="Aquarelle d’un dragon volant devant la pleine lune au-dessus d’un château dans la brume violette"
                            width={988}
                            height={1244}
                            priority
                            sizes="(max-width: 860px) 80vw, 420px"
                        />
                    </div>
                </div>
            </section>

            <section className={`conteneur ${styles.section}`} aria-labelledby="titre-nouveautes">
                <div className={styles.titreSection}>
                    <h2 id="titre-nouveautes">Tout juste sortis du pinceau</h2>
                    <Link href="/boutique">Tout voir →</Link>
                </div>
                <GrilleProduits produits={nouveautes} prioritaires={4} />
            </section>

            <section className={`conteneur ${styles.section}`} aria-labelledby="titre-club">
                <div className={styles.club}>
                    <Lavis couleur="sable" className={styles.clubLavis} graine={11} />
                    <div className={styles.clubTexte}>
                        <p className={styles.surtitre}>Chaque mois dans votre boîte aux lettres</p>
                        <h2 id="titre-club">Le {SITE.mailClub.nom} ✉️</h2>
                        <p>
                            Rejoignez le cercle des lectrices et lecteurs de fables : chaque mois,
                            une enveloppe avec {decrireContenuMailClub()} exclusifs, réservés aux
                            membres.
                        </p>
                        <Link href="/mail-club" className="bouton bouton-cacao">
                            Découvrir le Mail Club
                        </Link>
                    </div>
                    <div className={styles.clubImage}>
                        <Image
                            src="/maquette/stickers-automne.png"
                            alt="Stickers d’automne : citrouilles, pull, chocolat chaud, petite sorcière et fantôme"
                            width={686}
                            height={1178}
                            sizes="(max-width: 860px) 60vw, 300px"
                        />
                    </div>
                </div>
            </section>

            <section
                className={`conteneur ${styles.section} ${styles.alice}`}
                aria-labelledby="titre-alice"
            >
                <Feuille
                    forme="simple"
                    couleur="sauge"
                    className={styles.aliceFeuille}
                    rotation={-40}
                />
                <h2 id="titre-alice">
                    Bonjour, moi c’est Alice <PortraitClinDoeil />
                </h2>
                <p>
                    Grande amatrice de livres, de fantasy et de papeterie (évidemment), je passe une
                    bonne partie de mon temps à dessiner et à imaginer de nouvelles collections.
                    J’aime explorer différentes techniques, tester des idées et donner vie à des
                    illustrations inspirées de tout ce qui nourrit mon imaginaire.
                </p>
                <Link href="/a-propos">Lire mon histoire →</Link>
            </section>
        </>
    );
}

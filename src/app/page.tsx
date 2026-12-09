import Image from 'next/image';
import Link from 'next/link';
import { GrilleProduits } from '@/components/CarteProduit';
import { Feuille, Lavis, Lune } from '@/components/Decor';
import { listerNouveautes } from '@/lib/catalogue/catalogue';
import { SITE } from '@/lib/site';
import styles from './page.module.css';

export default async function Accueil() {
    const nouveautes = await listerNouveautes(8);

    return (
        <>
            <section className={`conteneur ${styles.hero}`}>
                <div className={styles.heroTexte}>
                    <Lavis couleur="lavande" className={styles.heroLavis} graine={7} />
                    <p className={styles.surtitre}>Il était une fois…</p>
                    <h1>
                        des petites choses
                        <br />
                        <span className={styles.souligne}>pleines de merveilleux</span>
                    </h1>
                    <p className={styles.intro}>
                        Stickers, marque-pages et prints aquarellés à la main : châteaux dans la
                        brume, sorcières distraites et douceurs d’automne, pour mettre un peu de
                        conte dans vos carnets.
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
                        couleur="citrouille"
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
                        couleur="ocre"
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
                    <Lavis couleur="ocre" className={styles.clubLavis} graine={11} />
                    <div className={styles.clubTexte}>
                        <p className={styles.surtitre}>Chaque mois dans votre boîte aux lettres</p>
                        <h2 id="titre-club">Le Mail Club ✉️</h2>
                        {/* TODO(Alice) : décrire précisément le contenu du Mail Club. */}
                        <p>
                            Rejoignez le cercle des lectrices et lecteurs de fables : chaque mois,
                            une enveloppe garnie d’illustrations exclusives, de stickers et de
                            petites surprises, réservée aux membres.
                        </p>
                        <a
                            href={SITE.liens.mailClub}
                            className="bouton bouton-lavande"
                            target="_blank"
                            rel="noopener"
                        >
                            Rejoindre sur Patreon
                        </a>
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
                <h2 id="titre-alice">Bonjour, moi c’est Alice 💐</h2>
                <p>
                    {/* TODO(Alice) : texte de présentation définitif. */}
                    Je dessine, je peins et je découpe à la main chaque petite création de la
                    boutique, depuis mon atelier en France. J’aime les contes, les après-midi
                    pluvieux avec un chocolat chaud et les feuilles qui craquent sous les pieds.
                </p>
                <Link href="/a-propos">Lire mon histoire →</Link>
            </section>
        </>
    );
}

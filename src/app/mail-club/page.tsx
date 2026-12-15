import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Feuille, Lavis } from '@/components/Decor';
import { formaterPrix } from '@/lib/format';
import { chargerTarifs } from '@/lib/mailClub/tarifs';
import { decrireContenuMailClub, SITE } from '@/lib/site';
import { BoutonAbonnement } from './BoutonAbonnement';
import styles from './page.module.css';

const MAIL_CLUB = SITE.mailClub;

export const metadata: Metadata = {
    title: MAIL_CLUB.nom,
    description: `Chaque mois, une enveloppe illustrée par Alice : ${decrireContenuMailClub()} exclusifs, envoyés chez vous.`,
};

const ICONES: Record<string, string> = { print: '🖼️', stickers: '🍄', 'marque-page': '📖' };

function icone(element: string) {
    const cle = Object.keys(ICONES).find((k) => element.includes(k));
    return cle ? ICONES[cle] : '✨';
}

export default async function PageMailClub() {
    const tarifs = await chargerTarifs();
    const ouvert = tarifs.fr !== null || tarifs.ue !== null;

    return (
        <div className="conteneur">
            <section className={styles.hero}>
                <div className={styles.heroTexte}>
                    <Lavis couleur="sable" className={styles.lavis} graine={13} />
                    <p className={styles.surtitre}>Chaque mois dans votre boîte aux lettres</p>
                    <h1>Le {MAIL_CLUB.nom} ✉️</h1>
                    <p className={styles.accroche}>
                        Et si vous receviez autre chose que des factures et des publicités ?
                    </p>
                    <p className={styles.intro}>
                        Le {MAIL_CLUB.nom}, c’est un rendez-vous mensuel autour de l’illustration et
                        de la papeterie. Chaque mois, je prépare une enveloppe remplie de créations
                        exclusives, imaginées et illustrées par mes soins, avec une petite lettre à
                        découvrir.
                    </p>
                    <p className={styles.intro}>
                        De nouvelles illustrations, des surprises et un thème différent chaque mois.
                        Le tout directement dans votre boîte aux lettres !
                    </p>
                    {tarifs.fr !== null && (
                        <p className={styles.prixAccroche}>
                            {formaterPrix(tarifs.fr)} par mois, livraison comprise
                        </p>
                    )}
                    <a href="#rejoindre" className="bouton">
                        Rejoindre le club
                    </a>
                </div>
                <div className={styles.heroImage}>
                    {/* TODO(Alice) : photo d'une enveloppe du Mail Club. */}
                    <Image
                        src="/maquette/stickers-automne.png"
                        alt="Stickers d’automne illustrés par Alice"
                        width={686}
                        height={1178}
                        priority
                        sizes="(max-width: 860px) 70vw, 320px"
                    />
                </div>
            </section>

            <section className={styles.section} aria-labelledby="titre-contenu">
                <h2 id="titre-contenu">Dans votre enveloppe, chaque mois</h2>
                <ul className={styles.contenu}>
                    {MAIL_CLUB.contenu.map((element) => (
                        <li key={element.titre}>
                            <span className={styles.icone} aria-hidden="true">
                                {icone(element.titre)}
                            </span>
                            <strong>{element.titre}</strong>
                            <span>{element.detail}</span>
                        </li>
                    ))}
                </ul>
                <p className={styles.note}>
                    Les créations du club sont réservées aux membres : elles changent chaque mois et
                    ne sont pas vendues ailleurs.
                </p>
            </section>

            <section className={styles.section} aria-labelledby="titre-fonctionnement">
                <h2 id="titre-fonctionnement">Comment ça marche ?</h2>
                <ol className={styles.etapes}>
                    <li>
                        <strong>Vous vous abonnez</strong> en quelques clics, paiement sécurisé par
                        Stripe.
                    </li>
                    <li>
                        <strong>Chaque mois</strong>, l’abonnement est renouvelé à la date de votre
                        inscription.
                    </li>
                    <li>
                        <strong>Vers le {MAIL_CLUB.jourEnvoi} de chaque mois</strong>, Alice poste
                        les enveloppes. La vôtre part au prochain envoi qui suit votre inscription,
                        et un e-mail vous prévient de son départ.
                    </li>
                    <li>
                        <strong>Vous résiliez quand vous voulez</strong>, en ligne : vous recevez
                        tout de même l’enveloppe du mois déjà payé.
                    </li>
                </ol>
            </section>

            <section id="rejoindre" className={styles.section} aria-labelledby="titre-rejoindre">
                <h2 id="titre-rejoindre">Rejoindre le club</h2>
                {ouvert ? (
                    <div className={styles.formules}>
                        <Formule
                            titre="Livraison en France"
                            detail="France métropolitaine et Corse"
                            montant={tarifs.fr}
                            zone="fr"
                        />
                        <Formule
                            titre="Livraison dans l’Union européenne"
                            detail="Les 26 autres pays de l’UE"
                            montant={tarifs.ue}
                            zone="ue"
                        />
                    </div>
                ) : (
                    <p className={styles.ferme}>
                        Les inscriptions ouvrent très bientôt… Suivez Alice sur{' '}
                        <a href={SITE.liens.instagram} target="_blank" rel="noopener">
                            Instagram
                        </a>{' '}
                        pour ne pas les manquer ! 🍂
                    </p>
                )}
                <p className={styles.note}>
                    Sans engagement · Lettre non suivie · TVA non applicable, art. 293 B du CGI ·{' '}
                    <Link href="/cgv#abonnement-mail-club">Conditions de l’abonnement</Link>
                </p>
            </section>

            <section className={styles.section} aria-labelledby="titre-membres">
                <Feuille forme="simple" couleur="sauge" className={styles.feuille} rotation={-30} />
                <h2 id="titre-membres">Déjà membre ?</h2>
                <p>
                    Résilier, changer de carte bancaire ou mettre à jour votre adresse de livraison
                    : tout se fait depuis votre espace d’abonnement. Indiquez l’e-mail utilisé lors
                    de l’inscription, vous recevrez un lien de connexion.
                </p>
                {MAIL_CLUB.portail ? (
                    <a href={MAIL_CLUB.portail} className="bouton bouton-secondaire">
                        Gérer mon abonnement
                    </a>
                ) : (
                    <p>
                        Écrivez à <a href={`mailto:${SITE.emailContact}`}>{SITE.emailContact}</a>.
                    </p>
                )}
            </section>
        </div>
    );
}

function Formule(props: {
    titre: string;
    detail: string;
    montant: number | null;
    zone: 'fr' | 'ue';
}) {
    return (
        <div className={styles.formule}>
            <h3>{props.titre}</h3>
            <p className={styles.detail}>{props.detail}</p>
            {props.montant !== null ? (
                <>
                    <p className={styles.prix}>
                        {formaterPrix(props.montant)} <span>/ mois</span>
                    </p>
                    <p className={styles.detail}>livraison comprise</p>
                    <BoutonAbonnement zone={props.zone} />
                </>
            ) : (
                <p className={styles.detail}>Bientôt disponible</p>
            )}
        </div>
    );
}

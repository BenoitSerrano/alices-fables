'use client';

import Image from 'next/image';
import { useState } from 'react';
import styles from './Galerie.module.css';

function Galerie(props: { images: string[]; nom: string }) {
    const [index, setIndex] = useState(0);
    if (props.images.length === 0) {
        return <div className={styles.principale} aria-hidden="true" />;
    }
    return (
        <div className={styles.galerie}>
            <div className={styles.principale}>
                <Image
                    src={props.images[index]}
                    alt={`${props.nom}, photo ${index + 1} sur ${props.images.length}`}
                    fill
                    priority
                    sizes="(max-width: 860px) 92vw, 560px"
                    className={styles.image}
                />
            </div>
            {props.images.length > 1 && (
                <ul className={styles.vignettes} aria-label="Autres photos">
                    {props.images.map((image, i) => (
                        <li key={image + i}>
                            <button
                                type="button"
                                className={`${styles.vignette} ${i === index ? styles.active : ''}`}
                                onClick={() => setIndex(i)}
                                aria-label={`Voir la photo ${i + 1}`}
                                aria-pressed={i === index}
                            >
                                <Image
                                    src={image}
                                    alt=""
                                    fill
                                    sizes="80px"
                                    className={styles.image}
                                />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export { Galerie };

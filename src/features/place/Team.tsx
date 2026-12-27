import { team } from '../../content/house';
import { Photo } from '../../ui/Photo';
import styles from './Team.module.css';

/** A oscuras solo se ve la cara; al bajar se prende la luz y aparece el equipo. */
export function Team() {
  return (
    <section className={styles.team} aria-labelledby="team-title">
      <div className={styles.photo}>
        <Photo name="equipo" alt={team.alt} sizes="(min-width: 52rem) 55vw, 100vw" />
      </div>
      <h2 id="team-title" className={styles.title}>
        <span>{team.hush}</span> <span className={styles.answer}>{team.answer}</span>
      </h2>
      <div className={styles.story}>
        {team.story.map(paragraph => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </section>
  );
}

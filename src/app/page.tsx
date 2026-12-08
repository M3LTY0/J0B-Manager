import Link from 'next/link';

import styles from './page.module.css';

export default function LandingPage() {
  return (
    <main className={styles.screen}>
      <h1 className={styles.title}>Teamployee</h1>

      <Link className={styles.button} href="/home">
        Continue
      </Link>
    </main>
  );
}

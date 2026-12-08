import Link from 'next/link';

import styles from './page.module.css';

export default function HomePage() {
  return (
    <main className={styles.screen}>
      <h1 className={styles.title}>Home</h1>

      <Link className={styles.button} href="/manager">
        Manager
      </Link>
    </main>
  );
}

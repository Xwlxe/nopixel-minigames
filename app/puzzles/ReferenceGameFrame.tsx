import styles from './ReferenceGameFrame.module.css';

interface ReferenceGameFrameProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export default function ReferenceGameFrame({ title, subtitle, children }: ReferenceGameFrameProps) {
  return (
    <section className={styles.frame} aria-label={`${title} practice game`}>
      <header className={styles.header}>
        <p className={styles.brand}><span className={styles.brandDot} aria-hidden="true" /> NoPixel Practice</p>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.subtitle}>{subtitle}</p>
      </header>
      <div className={styles.body}>{children}</div>
    </section>
  );
}

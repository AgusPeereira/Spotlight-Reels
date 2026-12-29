import { useEffect, useState } from 'react';
import { site } from '../config/site';
import { promoEndText, timeLeft, usePromo } from '../promo';
import styles from './PromoBar.module.css';

// Franja con la promo y la cuenta regresiva. Si no hay promo activa, no aparece.
export default function PromoBar() {
  return usePromo() ? <Bar /> : null;
}

function Bar() {
  const [left, setLeft] = useState(timeLeft);
  useEffect(() => {
    const timer = setInterval(() => setLeft(timeLeft()), 1000);
    return () => clearInterval(timer);
  }, []);

  const seconds = Math.floor(left / 1000);
  const parts = [
    { value: Math.floor(seconds / 86400), label: 'days' },
    { value: Math.floor(seconds / 3600) % 24, label: 'hrs' },
    { value: Math.floor(seconds / 60) % 60, label: 'min' },
    { value: seconds % 60, label: 'sec' },
  ];

  return (
    <aside className={styles.bar} aria-label="Limited-time offer">
      <div className={`container ${styles.inner}`}>
        <p className={styles.text}>
          <strong>{site.promo.text} every pack</strong>
          <span>Ends {promoEndText()}</span>
        </p>
        {/* El lector de pantalla lee la fecha de fin; los segundos serían ruido */}
        <div className={styles.clock} aria-hidden="true">
          {parts.map((p) => (
            <span key={p.label} className={styles.unit}>
              <b>{String(p.value).padStart(2, '0')}</b>
              {p.label}
            </span>
          ))}
        </div>
      </div>
    </aside>
  );
}

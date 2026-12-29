import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router';
import { getPack, type Pack } from '../config/site';
import { getOffer, usePromo } from '../promo';
import { useSeo } from '../hooks/useSeo';
import ContactHelp from '../components/ContactHelp';
import {
  clearSentOrder,
  emptyOrder,
  readSentOrder,
  stepNames,
  validateStep,
  type OrderData,
  type OrderErrors,
  type SentOrder,
} from '../order/orderData';
import { FootageStep, PermissionsStep, PlayerStep, VideoStep } from '../order/steps';
import PaymentStep, { OrderSent } from '../order/PaymentStep';
import styles from '../order/Order.module.css';

const PAYMENT = stepNames.length - 1;

// Compra por etapas: /order/starter, /order/pro, /order/elite
export default function Order() {
  const { pack: packId } = useParams();
  const pack = getPack(packId);

  useSeo(
    pack ? `Order ${pack.name} | Spotlight Reels` : 'Order | Spotlight Reels',
    'Tell us about the player, share your footage and pay securely with PayPal.',
  );

  // Si el paquete no existe, volvemos a la sección de paquetes
  if (!pack) return <Navigate to="/#packages" replace />;

  return <OrderContent key={pack.id} pack={pack} />;
}

function OrderContent({ pack }: { pack: Pack }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [data, setData] = useState<OrderData>(emptyOrder);
  const [errors, setErrors] = useState<OrderErrors>({});
  const [reached, setReached] = useState(0); // hasta qué etapa llegó
  // Pedido ya mandado que falta pagar (por ejemplo, si vuelve de PayPal)
  const [sent, setSent] = useState<SentOrder | null>(() => {
    const saved = readSentOrder();
    return saved?.pack === pack.id && !saved.paid ? saved : null;
  });
  const promoOn = usePromo();
  const promo = sent ? !!sent.promo : promoOn;
  const { price, regularPrice } = getOffer(pack, promo);
  const titleRef = useRef<HTMLHeadingElement>(null);

  // La etapa va en el historial: el botón "atrás" del celular vuelve una etapa
  const wanted = Number(location.state?.step ?? 0);
  const step = sent ? PAYMENT : Math.min(wanted, reached);

  // Al cambiar de etapa, el lector de pantalla y el teclado siguen desde el título
  const lastStep = useRef(step);
  useEffect(() => {
    if (lastStep.current === step) return;
    lastStep.current = step;
    titleRef.current?.focus({ preventScroll: true });
  }, [step]);

  // Aviso del navegador si cierra o recarga con datos sin mandar
  const unsaved = data !== emptyOrder && !sent;
  useEffect(() => {
    if (!unsaved) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [unsaved]);

  function set(changes: Partial<OrderData>) {
    setData((d) => ({ ...d, ...changes }));
    // Al corregir un campo, se borra su error
    setErrors((e) => {
      const next = { ...e };
      for (const key of Object.keys(changes)) delete next[key as keyof OrderData];
      return next;
    });
  }

  function goTo(next: number) {
    setErrors({});
    setReached((r) => Math.max(r, next));
    navigate(location.pathname, { state: { step: next } });
  }

  // Muestra los errores de una etapa y lleva el foco al primero
  function showErrors(found: OrderErrors) {
    setErrors(found);
    document.getElementById(Object.keys(found)[0])?.focus();
  }

  function handleContinue() {
    const found = validateStep(step, data);
    if (Object.keys(found).length) showErrors(found);
    else goTo(step + 1);
  }

  // Antes de mandar: si algo quedó incompleto, vuelve a esa etapa
  function isComplete() {
    for (let s = 0; s < PAYMENT; s++) {
      const found = validateStep(s, data);
      if (Object.keys(found).length) {
        goTo(s);
        setErrors(found);
        return false;
      }
    }
    return true;
  }

  function restart() {
    clearSentOrder();
    setSent(null);
    setData(emptyOrder);
    setReached(0);
    navigate(location.pathname, { replace: true });
  }

  const titles = [
    'Who is the player?',
    'What is the video for?',
    'Share your footage',
    'Your details',
    sent ? 'Finish your payment' : 'Review and pay',
  ];
  const stepProps = { data, errors, set, pack };

  return (
    <div className={`container ${styles.page}`}>
      <Link to="/#packages" className={styles.back}>
        ← All packages
      </Link>

      <div className={styles.layout}>
        <div>
          <div className={styles.head}>
            <h1 className={styles.title}>
              {pack.name} <em>pack</em>
            </h1>
            <strong className={styles.price}>
              {regularPrice && (
                <>
                  <span className="sr-only">Regular price </span>
                  <s>${regularPrice}</s>{' '}
                </>
              )}
              ${price} <span>USD</span>
            </strong>
          </div>

          <Progress step={step} canGoBack={!sent} goTo={goTo} />

          <form
            className={styles.box}
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (step < PAYMENT) handleContinue();
            }}
          >
            <h2 ref={titleRef} tabIndex={-1} className={styles.stepTitle}>
              {titles[step]}
            </h2>

            <div key={step} className={styles.stepBody}>
              {step === 0 && <PlayerStep {...stepProps} />}
              {step === 1 && <VideoStep {...stepProps} />}
              {step === 2 && <FootageStep {...stepProps} />}
              {step === 3 && <PermissionsStep {...stepProps} />}
              {step === PAYMENT &&
                (sent ? (
                  <OrderSent order={sent} pack={pack} onRestart={restart} />
                ) : (
                  <PaymentStep data={data} pack={pack} promo={promo} goTo={goTo} isComplete={isComplete} onSent={setSent} />
                ))}
            </div>

            {!sent && (
              <div className={styles.actions}>
                {step > 0 && (
                  <button type="button" className="btn btn-secondary" onClick={() => goTo(step - 1)}>
                    Back
                  </button>
                )}
                {step < PAYMENT && (
                  <button type="submit" className="btn btn-primary">
                    Continue
                  </button>
                )}
              </div>
            )}
          </form>
        </div>

        <aside className={styles.side} aria-label="Your pack">
          <PackSummary pack={pack} />
          <ContactHelp />
        </aside>
      </div>
    </div>
  );
}

// Barra de etapas. Las que ya pasaste se pueden tocar para volver.
function Progress({ step, canGoBack, goTo }: { step: number; canGoBack: boolean; goTo: (s: number) => void }) {
  return (
    <nav aria-label="Order steps" className={styles.progress}>
      <p className={styles.progressText}>
        Step {step + 1} of {stepNames.length}: <strong>{stepNames[step]}</strong>
      </p>
      <ol>
        {stepNames.map((name, i) => (
          <li key={name} data-state={i < step ? 'done' : i === step ? 'current' : 'next'}>
            <button
              type="button"
              disabled={i >= step || !canGoBack}
              aria-current={i === step ? 'step' : undefined}
              onClick={() => goTo(i)}
            >
              <span className={styles.bar} aria-hidden="true" />
              <span className={styles.stepName}>{name}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function PackSummary({ pack }: { pack: Pack }) {
  return (
    <div className={styles.summary}>
      <p className={styles.outcome}>{pack.outcome}</p>
      <h2 className={styles.subhead}>What’s included</h2>
      <ul className={styles.includes}>
        {pack.includes.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <div className={styles.deliveryRow}>
        <span>Delivery</span>
        <strong>{pack.delivery}</strong>
      </div>
      <p className={styles.fine}>
        Delivery time starts once we have your payment and your complete footage and details.
      </p>
    </div>
  );
}

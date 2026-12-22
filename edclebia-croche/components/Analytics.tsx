'use client';

import { useCallback, useEffect, useState } from 'react';
import { analytics } from '@/lib/content';
import { hasAnalytics, trackEvent } from '@/lib/track';
import { chosenProduct } from '@/lib/store';
import s from './Analytics.module.css';

const KEY = 'edclebia-medicao';

type W = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  fbq?: Fbq;
  _fbq?: Fbq;
};

type Fbq = ((...args: unknown[]) => void) & {
  queue?: unknown[];
  callMethod?: (...args: unknown[]) => void;
  push?: unknown;
  loaded?: boolean;
  version?: string;
};

function addScript(src: string) {
  const el = document.createElement('script');
  el.async = true;
  el.src = src;
  document.head.appendChild(el);
}

function load() {
  const w = window as W;
  if (analytics.ga4 && !w.gtag) {
    w.dataLayer = w.dataLayer ?? [];
    // o GA exige o objeto `arguments` original na fila, não um array
    w.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments);
    };
    w.gtag('js', new Date());
    w.gtag('config', analytics.ga4);
    addScript(`https://www.googletagmanager.com/gtag/js?id=${analytics.ga4}`);
  }
  if (analytics.metaPixel && !w.fbq) {
    const fbq: Fbq = (...args: unknown[]) => {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue!.push(args);
    };
    fbq.queue = [];
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = '2.0';
    w.fbq = fbq;
    w._fbq = fbq;
    fbq('init', analytics.metaPixel);
    fbq('track', 'PageView');
    addScript('https://connect.facebook.net/en_US/fbevents.js');
  }
}

function readChoice() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

/**
 * Medição de cliques no WhatsApp. Só existe quando há um código em
 * `analytics` (lib/content.ts) e só carrega depois do "Aceitar" (LGPD).
 */
export function Analytics() {
  const [ask, setAsk] = useState(false);

  useEffect(() => {
    if (!hasAnalytics) return;
    const choice = readChoice();
    if (choice === 'sim') load();
    else if (choice !== 'nao') setAsk(true);

    // um único ouvinte cobre todos os botões de WhatsApp do site
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.('a[href*="wa.me/"]');
      if (!a) return;
      const origem = a.getAttribute('data-origem') ?? a.closest('section, footer, header')?.id ?? 'outro';
      trackEvent('clique_whatsapp', {
        origem: origem || 'outro',
        peca: origem === 'pedido' ? (chosenProduct.get()?.name ?? 'sem peça') : 'sem peça',
      });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  const choose = useCallback((ok: boolean) => {
    try {
      localStorage.setItem(KEY, ok ? 'sim' : 'nao');
    } catch {
      // navegação privada: vale só para esta visita
    }
    if (ok) load();
    setAsk(false);
  }, []);

  if (!ask) return null;
  return (
    <div className={s.bar} role="region" aria-label="Aviso de cookies">
      <p>Usamos cookies só para entender quais peças chamam mais atenção.</p>
      <div>
        <button type="button" onClick={() => choose(false)}>
          Recusar
        </button>
        <button type="button" className={s.ok} onClick={() => choose(true)}>
          Aceitar
        </button>
      </div>
    </div>
  );
}

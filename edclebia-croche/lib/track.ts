import { analytics } from './content';

type Params = Record<string, string>;
type W = Window & {
  gtag?: (...args: unknown[]) => void;
  fbq?: (...args: unknown[]) => void;
};

/** Há algum código de medição configurado em lib/content.ts? */
export const hasAnalytics = Boolean(analytics.ga4 || analytics.metaPixel);

/**
 * Registra um evento no Google Analytics e no Pixel da Meta, se estiverem ativos.
 * Sem código configurado (ou sem consentimento), não faz nada.
 */
export function trackEvent(event: 'escolheu_peca' | 'clique_whatsapp', params: Params = {}) {
  const w = window as W;
  w.gtag?.('event', event, params);
  if (event === 'clique_whatsapp') w.fbq?.('track', 'Contact', params);
  else w.fbq?.('trackCustom', event, params);
}

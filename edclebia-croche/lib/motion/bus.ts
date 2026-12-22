/**
 * Barramento mínimo entre o scroll (Lenis) e quem precisa reagir a ele
 * (motores WebGL, header). Evita contexto React em caminho quente.
 */
type ScrollInfo = { y: number; velocity: number; direction: number };
type Listener = (s: ScrollInfo) => void;

const listeners = new Set<Listener>();
let current: ScrollInfo = { y: 0, velocity: 0, direction: 1 };

export const scrollBus = {
  emit(s: ScrollInfo) {
    current = s;
    listeners.forEach((l) => l(s));
  },
  on(l: Listener) {
    listeners.add(l);
    l(current);
    return () => {
      listeners.delete(l);
    };
  },
  get: () => current,
};

/** Sinal de "intro concluída" (preloader → hero). */
type Fn = () => void;
const introListeners = new Set<Fn>();
let introDone = false;
export const introBus = {
  done() {
    if (introDone) return;
    introDone = true;
    introListeners.forEach((f) => f());
  },
  on(f: Fn) {
    if (introDone) f();
    else introListeners.add(f);
    return () => {
      introListeners.delete(f);
    };
  },
  isDone: () => introDone,
};

/** Acesso ao Lenis para rolagens programáticas. */
type Scroller = (y: number) => void;
let scroller: Scroller | null = null;
export function setScroller(s: Scroller | null) {
  scroller = s;
}
/** Pula direto para uma posição (sem animar), mantendo o Lenis em dia. */
export function jumpTo(y: number) {
  if (scroller) scroller(y);
  else window.scrollTo(0, y);
}

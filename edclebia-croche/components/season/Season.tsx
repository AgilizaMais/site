'use client';

import { useEffect, useState } from 'react';
import { season } from '@/lib/content';
import { ArrowRight } from '@/components/Icons';
import { ScrollTrigger } from '@/lib/motion/gsap';
import s from './Season.module.css';

/** Faixa sazonal: some sozinha depois de `season.showUntil`. */
export function Season() {
  const [over, setOver] = useState(false);

  useEffect(() => {
    if (new Date() > new Date(`${season.showUntil}T23:59:59`)) setOver(true);
  }, []);

  // a faixa some do layout: a vitrine pinada precisa recalcular onde começa
  useEffect(() => {
    if (over) ScrollTrigger.refresh();
  }, [over]);

  if (over) return null;
  return (
    <aside className={`on-dark ${s.strip}`} aria-label={season.title}>
      <div className={`container ${s.inner}`}>
        <p className={`display ${s.title}`}>
          {season.title} <em className="accent">{season.accent}</em>
        </p>
        <p className={s.text}>{season.text}</p>
        <a href="#encomenda" className={`btn btn-outline-light ${s.cta}`}>
          {season.cta} <ArrowRight className="btn-arrow" />
        </a>
      </div>
    </aside>
  );
}

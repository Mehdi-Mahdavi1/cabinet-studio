'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent, ReactNode } from 'react';

type Props = {
  before: ReactNode;
  after: ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  /** CSS aspect-ratio, e.g. "16 / 10" */
  aspectRatio?: string;
  /** Plays a one-time sweep from "before" to the middle when the slider mounts. */
  intro?: boolean;
  label?: string;
};

/**
 * Before/after slider.
 * - Pointer drag with capture (keeps tracking outside the element), touch-action: pan-y so
 *   vertical page scroll still works on phones.
 * - Position is written straight to styles through refs while dragging (no re-render per move).
 * - Keyboard: arrows, Home, End.
 * - "after" is shown on the physical left, "before" on the right: it reads right-to-left in Persian.
 */
export function CompareSlider({
  before,
  after,
  beforeLabel = 'قبل',
  afterLabel = 'بعد',
  aspectRatio = '16 / 10',
  intro = false,
  label = 'مقایسه قبل و بعد. با کشیدن یا با کلیدهای جهت‌دار تغییر دهید.',
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const afterRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const pos = useRef(50);
  const widthRef = useRef(0);
  const dragging = useRef(false);
  /** True once the person has touched the slider, so the intro never fights them. */
  const taken = useRef(false);
  const [aria, setAria] = useState(50);

  const apply = useCallback((p: number) => {
    const clamped = Math.min(100, Math.max(0, p));
    pos.current = clamped;
    if (afterRef.current) afterRef.current.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
    if (handleRef.current)
      handleRef.current.style.transform = `translateX(${(widthRef.current * clamped) / 100}px)`;
  }, []);

  // Track width so the handle can be positioned with transform (compositor-friendly).
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      widthRef.current = entry.contentRect.width;
      apply(pos.current);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [apply]);

  // One orchestrated entrance: the "after" layer sweeps in once.
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!intro || reduced) {
      apply(50);
      return;
    }
    apply(0);
    const start = performance.now();
    const duration = 1400;
    const delay = 350;
    let raf = 0;
    // ease-in-out (matches --ease-in-out): on-screen movement
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const tick = (now: number) => {
      if (taken.current) return;
      const t = Math.min(1, Math.max(0, (now - start - delay) / duration));
      apply(ease(t) * 50);
      if (t < 1) raf = requestAnimationFrame(tick);
      else setAria(50);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [intro, apply]);

  const fromPointer = (e: PointerEvent) => {
    const rect = rootRef.current!.getBoundingClientRect();
    apply(((e.clientX - rect.left) / rect.width) * 100);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary || dragging.current) return; // ignore extra fingers
    dragging.current = true;
    taken.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.dataset.dragging = 'true';
    fromPointer(e);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging.current && e.isPrimary) fromPointer(e);
  };
  const end = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    dragging.current = false;
    e.currentTarget.dataset.dragging = 'false';
    setAria(Math.round(pos.current));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 20 : 5;
    let next: number | null = null;
    if (e.key === 'ArrowLeft') next = pos.current - step;
    if (e.key === 'ArrowRight') next = pos.current + step;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = 100;
    if (next === null) return;
    e.preventDefault();
    taken.current = true;
    apply(next);
    setAria(Math.round(pos.current));
  };

  return (
    <div
      ref={rootRef}
      className="compare"
      style={{ aspectRatio }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <div className="compare-layer">{before}</div>
      <div ref={afterRef} className="compare-layer compare-after">
        {after}
      </div>
      <span className="compare-tag compare-tag-after">{afterLabel}</span>
      <span className="compare-tag compare-tag-before">{beforeLabel}</span>
      <div
        ref={handleRef}
        className="compare-handle"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={aria}
        aria-valuetext={`${aria}٪ از طرح جدید نمایش داده می‌شود`}
        onKeyDown={onKeyDown}
      >
        <span className="compare-knob" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M7 5l-5 5 5 5M13 5l5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </div>
  );
}

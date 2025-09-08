// Lightweight compatibility layer to let existing framer-motion style
// components keep working after switching imports to 'motion'.
// NOTE: This is a minimal shim and does not replicate full framer-motion
// feature parity. It uses the 'motion' (Motion One) animate() utility
// where possible and falls back to immediate style application.

import React, { useRef, useEffect, useImperativeHandle } from 'react';
import { animate } from 'motion';

export type Variants = Record<string, any>;
export type PanInfo = { offset: { x: number; y: number } };

interface BaseProps extends Omit<React.HTMLAttributes<HTMLElement>, 'onDrag' | 'onDragStart'> {
  initial?: string | Record<string, any>;
  animate?: string | Record<string, any>;
  exit?: string | Record<string, any>; // currently ignored
  variants?: Variants;
  transition?: { duration?: number; ease?: any } & Record<string, any>;
  drag?: boolean | 'x' | 'y';
  dragConstraints?: { top?: number; bottom?: number; left?: number; right?: number };
  dragElastic?: number;
  onDragStart?: (e: PointerEvent, info: PanInfo) => void;
  onDrag?: (e: PointerEvent, info: PanInfo) => void;
}

const resolveVariant = (v: string | Record<string, any> | undefined, variants?: Variants) => {
  if (!v) return {};
  if (typeof v === 'string') return (variants && variants[v]) || {};
  return v;
};

function createMotionComponent<Tag extends keyof JSX.IntrinsicElements>(tag: Tag) {
  const Comp = React.forwardRef<HTMLElement, BaseProps>((props, ref) => {
    const { initial, animate: animateProp, variants, transition, drag, onDragStart, onDrag, style, ...rest } = props as BaseProps & { style?: React.CSSProperties };
    const elRef = useRef<HTMLElement | null>(null);
    useImperativeHandle(ref, () => elRef.current as HTMLElement);

    // Apply initial styles synchronously before paint
    const initialStyles = resolveVariant(initial, variants);
    const animateStyles = resolveVariant(animateProp, variants);

    useEffect(() => {
      const el = elRef.current;
      if (!el) return;
      // Apply initial styles immediately (first render has them inline via style merge below)
      if (animateStyles && Object.keys(animateStyles).length) {
        try {
          animate(el, animateStyles, transition ? { duration: transition.duration, ease: transition.easing } : undefined);
        } catch {
          // Fallback direct assignment
          Object.assign(el.style, animateStyles);
        }
      }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Basic drag (pointer) support (very simplified vertical/horizontal tracking)
    useEffect(() => {
      if (!drag) return;
      const el = elRef.current as HTMLElement | null;
      if (!el) return;
      let startX = 0; let startY = 0; let lastX = 0; let lastY = 0;
      let active = false;
      const handlePointerDown = (e: PointerEvent) => {
        active = true;
        startX = e.clientX; startY = e.clientY;
        lastX = 0; lastY = 0;
        el.setPointerCapture(e.pointerId);
        onDragStart?.(e, { offset: { x: 0, y: 0 } });
      };
      const handlePointerMove = (e: PointerEvent) => {
        if (!active) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        const offset = { x: dx, y: dy };
        if (drag === 'x') {
          el.style.transform = `translateX(${dx}px)`;
        } else if (drag === 'y') {
          el.style.transform = `translateY(${dy}px)`;
        } else if (drag === true) {
          el.style.transform = `translate(${dx}px, ${dy}px)`;
        }
        lastX = dx; lastY = dy;
        onDrag?.(e, { offset });
      };
      const handlePointerUp = (e: PointerEvent) => {
        if (!active) return;
        active = false;
        el.releasePointerCapture(e.pointerId);
      };
      el.addEventListener('pointerdown', handlePointerDown);
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
      return () => {
        el.removeEventListener('pointerdown', handlePointerDown);
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerup', handlePointerUp);
      };
    }, [drag, onDragStart, onDrag]);

    const mergedStyle: React.CSSProperties = { ...(style || {}), ...initialStyles };
    const Element: any = tag;
    return <Element ref={elRef} style={mergedStyle} {...rest} />;
  });
  Comp.displayName = `MotionCompat.${String(tag)}`;
  return Comp as any;
}

export const motion = new Proxy({}, {
  get: (_t, prop: string) => createMotionComponent(prop as keyof JSX.IntrinsicElements)
}) as Record<string, React.FC<BaseProps>>;

// Minimal AnimatePresence stub – simply renders children.
export const AnimatePresence: React.FC<{ children: React.ReactNode; mode?: string }>= ({ children }) => <>{children}</>;

export default motion;

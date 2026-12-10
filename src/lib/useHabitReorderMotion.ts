import { useLayoutEffect, useRef } from 'react';

export function useHabitReorderMotion<T extends HTMLElement = HTMLElement>(order: string) {
  const list = useRef<T>(null);
  const positions = useRef(new Map<string, number>());

  useLayoutEffect(() => {
    if (typeof Element.prototype.animate !== 'function') return;
    if (!list.current) {
      positions.current.clear();
      return;
    }
    const rows = Array.from(list.current.querySelectorAll<HTMLElement>('[data-habit-row]'));
    const previous = positions.current;
    const next = new Map<string, number>();
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    for (const row of rows) {
      row.getAnimations().filter((animation) => animation.id === 'habit-reorder')
        .forEach((animation) => animation.cancel());
    }
    const listTop = list.current.getBoundingClientRect().top;
    const measured = rows.map((row) => ({ row, id: row.dataset.habitRow!, top: row.getBoundingClientRect().top - listTop }));
    for (const { row, id, top } of measured) {
      const oldTop = previous.get(id);
      next.set(id, top);
      if (reduceMotion || oldTop === undefined || Math.abs(oldTop - top) < 2 || Math.abs(oldTop - top) > 420) continue;
      const animation = row.animate(
        [{ transform: `translateY(${oldTop - top}px)` }, { transform: 'translateY(0)' }],
        { duration: 360, easing: 'cubic-bezier(.2,.82,.22,1)' },
      );
      animation.id = 'habit-reorder';
    }
    positions.current = next;
  }, [order]);

  return list;
}

import { useEffect, useRef } from 'react';

type ChoicesProps = {
  items: string[];
  selected: number | null;
  onSelect: (index: number | null) => void;
};

// A grid on large screens and a sideways strip on phones, see styles.css.
export function Choices({ items, selected, onSelect }: ChoicesProps) {
  const list = useRef<HTMLUListElement>(null);

  // Picking an object in the 3D scene brings its button into view on the strip.
  useEffect(() => {
    if (!list.current || selected === null) return;
    const item = list.current.children[selected] as HTMLElement;
    const centred = item.offsetLeft - (list.current.clientWidth - item.offsetWidth) / 2;
    list.current.scrollTo({ left: centred });
  }, [selected]);

  return (
    <ul ref={list} className="choices">
      {items.map((item, i) => (
        <li key={item}>
          <button
            type="button"
            aria-pressed={selected === i}
            onClick={() => onSelect(selected === i ? null : i)}
          >
            {item}
          </button>
        </li>
      ))}
    </ul>
  );
}

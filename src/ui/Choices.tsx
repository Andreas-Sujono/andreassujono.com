import { useEffect, useRef } from 'react';

type ChoicesProps = {
  items: string[];
  // Shown in place of the text, one per item.
  logos?: string[];
  selected: number | null;
  onSelect: (index: number | null) => void;
};

// A grid on large screens and a sideways strip on phones, see styles.css.
export function Choices({ items, logos, selected, onSelect }: ChoicesProps) {
  const list = useRef<HTMLUListElement>(null);

  // Picking an object in the 3D scene brings its button into view on the strip.
  useEffect(() => {
    if (!list.current || selected === null) return;
    const item = list.current.children[selected] as HTMLElement;
    const centred = item.offsetLeft - (list.current.clientWidth - item.offsetWidth) / 2;
    list.current.scrollTo({ left: centred });
  }, [selected]);

  return (
    <ul ref={list} className={logos ? 'choices logos' : 'choices'}>
      {items.map((item, i) => (
        <li key={item}>
          <button
            type="button"
            aria-pressed={selected === i}
            onClick={() => onSelect(selected === i ? null : i)}
          >
            {logos ? <img src={logos[i]} alt={item} /> : item}
          </button>
        </li>
      ))}
    </ul>
  );
}

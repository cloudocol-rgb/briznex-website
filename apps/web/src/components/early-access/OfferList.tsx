import { offer } from '@/content/early-access';

/** The three consolidated offer statements (D88), as numbered ruled rows (V3). */
export function OfferList() {
  return (
    <ol className="mt-6 border-t border-line">
      {offer.map((item, i) => (
        <li
          key={item.text}
          className="grid grid-cols-[2.5rem_minmax(0,1fr)] border-b border-line py-5 text-fg-secondary"
        >
          <span className="text-small font-semibold text-fg-brand tabular-nums">0{i + 1}</span>
          <span>
            {item.strong && <strong className="font-semibold text-fg">{item.strong}</strong>}
            {item.text}
          </span>
        </li>
      ))}
    </ol>
  );
}

import { CheckIcon, InfoIcon } from '@/components/ui/Icons';
import { offer } from '@/content/early-access';

/** The three consolidated offer statements (D88), shared by the homepage and /early-access. */
export function OfferList() {
  return (
    <ul className="mt-5 grid gap-3.5">
      {offer.map((item) => (
        <li
          key={item.text}
          className="grid grid-cols-[22px_minmax(0,1fr)] gap-2.5 text-neutral-700"
        >
          {item.icon === 'check' ? (
            <CheckIcon className="mt-[3px] size-5" />
          ) : (
            <InfoIcon className="mt-[3px] size-5" />
          )}
          <span>
            {item.strong && <strong className="font-semibold text-fg">{item.strong}</strong>}
            {item.text}
          </span>
        </li>
      ))}
    </ul>
  );
}

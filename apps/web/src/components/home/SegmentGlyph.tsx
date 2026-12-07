const paths: Record<string, React.ReactNode> = {
  traders: <path d="M3 10h18M4.5 10L6 5h12l1.5 5M5 10v9h14v-9M10 19v-5h4v5" />,
  wholesalers: (
    <>
      <rect x="3" y="13" width="8" height="7" rx="1" />
      <rect x="13" y="13" width="8" height="7" rx="1" />
      <rect x="8" y="5" width="8" height="7" rx="1" />
    </>
  ),
  distributors: (
    <>
      <path d="M2.5 6.5h11v9.5h-11zM13.5 10h4l3.5 3.5v2.5h-7.5" />
      <circle cx="6.5" cy="17.5" r="1.8" />
      <circle cx="17" cy="17.5" r="1.8" />
    </>
  ),
  growing: <path d="M3 20h5v-5h5v-5h5V5h3M16 5h5" />,
};

/** Decorative segment glyph; the segment name is the accessible content. */
export function SegmentGlyph({ id }: { id: string }) {
  return (
    <span
      aria-hidden="true"
      className="grid size-10 flex-none place-items-center rounded-[10px] bg-indigo-50 text-neutral-800 lg:mb-4"
    >
      <svg
        viewBox="0 0 24 24"
        className="size-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {paths[id]}
      </svg>
    </span>
  );
}

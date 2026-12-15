import Link from 'next/link';
import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import { ThemeLink } from '@/components/layout/ThemeLink';

type Variant = 'primary' | 'secondary' | 'inverse';
type Size = 'header' | 'md' | 'lg';

const base =
  'bx-btn inline-flex items-center justify-center gap-2 rounded-md border text-center font-semibold tracking-[-0.005em] no-underline transition-colors duration-(--motion-fast) ease-standard';

const variants: Record<Variant, string> = {
  primary:
    'border-transparent bg-action text-action-fg hover:bg-action-hover active:bg-action-active disabled:cursor-not-allowed disabled:border-line disabled:bg-action-disabled disabled:text-action-disabled-fg aria-disabled:cursor-progress',
  secondary:
    'border-line-input bg-surface text-fg hover:border-line-strong hover:bg-canvas active:bg-surface-brand-subtle',
  inverse: 'border-transparent bg-white text-neutral-900 hover:bg-neutral-100',
};

const sizes: Record<Size, string> = {
  header: 'min-h-(--control-h) whitespace-nowrap px-4 text-label',
  md: 'min-h-(--control-h) px-[18px] text-label',
  lg: 'min-h-(--control-h-lg) px-[22px] text-base',
};

interface CommonProps {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
}

type LinkButtonProps = CommonProps & { href: string; current?: boolean; preserveTheme?: boolean };
type ActionButtonProps = CommonProps & {
  href?: undefined;
  type?: 'button' | 'submit';
  disabled?: boolean;
  busy?: boolean;
};

/** The single button component: renders a link when `href` is given, otherwise a <button>. */
export function Button(props: LinkButtonProps | ActionButtonProps) {
  const { children, variant = 'primary', size = 'md', className } = props;
  const classes = cx(base, variants[variant], sizes[size], className);

  if (props.href !== undefined) {
    const { href, current } = props;
    if (props.preserveTheme) {
      return <ThemeLink href={href} className={classes}>{children}</ThemeLink>;
    }
    return href.startsWith('/') ? (
      <Link href={href} className={classes} aria-current={current ? 'page' : undefined}>
        {children}
      </Link>
    ) : (
      <a href={href} className={classes}>
        {children}
      </a>
    );
  }

  const { type = 'button', disabled, busy } = props;
  return (
    <button
      type={type}
      className={classes}
      disabled={disabled}
      aria-disabled={busy ? true : undefined}
    >
      {children}
    </button>
  );
}

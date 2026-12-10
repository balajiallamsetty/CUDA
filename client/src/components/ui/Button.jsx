const variants = {
  primary: 'bg-accent text-white shadow-card hover:bg-accent-hover focus-visible:ring-accent focus-visible:ring-offset-2',
  secondary: 'bg-transparent border border-line text-ink hover:border-ink focus-visible:ring-accent focus-visible:ring-offset-2',
  outline: 'bg-transparent border border-accent text-accent hover:bg-accent-soft focus-visible:ring-accent focus-visible:ring-offset-2',
  ghost: 'bg-transparent text-ink hover:bg-line-soft focus-visible:ring-accent focus-visible:ring-offset-2',
  inverse: 'bg-white text-ink shadow-lift hover:bg-white/90 focus-visible:ring-accent-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-ink',
  outlineInverse: 'bg-transparent border border-white/55 text-white hover:border-white hover:bg-white/10 focus-visible:ring-accent-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-ink',
  danger: 'bg-danger text-white hover:bg-danger/90 focus-visible:ring-danger focus-visible:ring-offset-2',
  success: 'bg-success text-white hover:bg-success/90 focus-visible:ring-success focus-visible:ring-offset-2',
};

const sizes = {
  sm: 'px-3.5 py-1.5 text-sm',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3.5 text-base',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  as: Component = 'button',
  disabled,
  ...props
}) {
  const classes = [
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-md text-center font-semibold transition duration-150',
    'disabled:cursor-not-allowed disabled:transform-none disabled:opacity-60 disabled:bg-line-soft disabled:text-muted disabled:border disabled:border-line disabled:shadow-none',
    'hover:enabled:-translate-y-px focus-visible:outline-none focus-visible:ring-2',
    variants[variant] || variants.primary,
    sizes[size] || sizes.md,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Component
      type={Component === 'button' ? type : undefined}
      className={classes}
      disabled={disabled}
      {...props}
    >
      {children}
    </Component>
  );
}

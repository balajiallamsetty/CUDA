import { useId } from 'react';

const controlClass = (error) =>
  `min-h-11 w-full rounded-md border bg-white px-3 py-2.5 text-base text-ink shadow-soft transition-colors focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 ${
    error ? 'border-danger' : 'border-line'
  }`;

function buildDescribedBy(hintId, errorId, userDescribedBy) {
  return [userDescribedBy, hintId, errorId].filter(Boolean).join(' ') || undefined;
}

export function Input({
  label,
  id,
  error,
  hint,
  className = '',
  'aria-describedby': userDescribedBy,
  ...props
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const hintId = hint && !error ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label className="text-sm font-semibold text-ink" htmlFor={inputId}>
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={buildDescribedBy(hintId, errorId, userDescribedBy)}
        className={controlClass(error)}
        {...props}
      />
      {hint && !error && (
        <span id={hintId} className="text-sm text-muted">
          {hint}
        </span>
      )}
      {error && (
        <span id={errorId} role="alert" className="text-xs font-medium text-danger">
          {error}
        </span>
      )}
    </div>
  );
}

export function Textarea({
  label,
  id,
  error,
  hint,
  className = '',
  'aria-describedby': userDescribedBy,
  ...props
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const hintId = hint && !error ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label className="text-sm font-semibold text-ink" htmlFor={inputId}>
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={buildDescribedBy(hintId, errorId, userDescribedBy)}
        className={`min-h-[120px] w-full rounded-md border bg-white px-3 py-2.5 text-base text-ink shadow-soft transition-colors focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 ${
          error ? 'border-danger' : 'border-line'
        }`}
        {...props}
      />
      {hint && !error && (
        <span id={hintId} className="text-sm text-muted">
          {hint}
        </span>
      )}
      {error && (
        <span id={errorId} role="alert" className="text-xs font-medium text-danger">
          {error}
        </span>
      )}
    </div>
  );
}

export function Select({
  label,
  id,
  error,
  hint,
  children,
  className = '',
  'aria-describedby': userDescribedBy,
  ...props
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const hintId = hint && !error ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label className="text-sm font-semibold text-ink" htmlFor={inputId}>
          {label}
        </label>
      )}
      <select
        id={inputId}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={buildDescribedBy(hintId, errorId, userDescribedBy)}
        className={controlClass(error)}
        {...props}
      >
        {children}
      </select>
      {hint && !error && (
        <span id={hintId} className="text-sm text-muted">
          {hint}
        </span>
      )}
      {error && (
        <span id={errorId} role="alert" className="text-xs font-medium text-danger">
          {error}
        </span>
      )}
    </div>
  );
}

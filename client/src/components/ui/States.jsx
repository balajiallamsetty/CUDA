import styles from './States.module.css';
import Button from './Button';

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  secondaryAction,
  headingLevel = 2,
}) {
  const Heading = headingLevel === 3 ? 'h3' : 'h2';
  return (
    <div className={styles.state}>
      <Heading className="!font-sans !text-xl !font-semibold text-ink">{title}</Heading>
      {description && <p className="mx-auto max-w-lg text-sm text-muted">{description}</p>}
      {(actionLabel || secondaryAction) && (
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          {actionLabel && onAction && (
            <Button onClick={onAction}>{actionLabel}</Button>
          )}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  description,
  onRetry,
  retryLabel = 'Try again',
  headingLevel = 2,
}) {
  const Heading = headingLevel === 3 ? 'h3' : 'h2';
  return (
    <div className={`${styles.state} ${styles.error}`} role="alert">
      <Heading className="!font-sans !text-xl !font-semibold text-ink">{title}</Heading>
      {description && <p className="mx-auto max-w-lg text-sm text-muted">{description}</p>}
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
    </div>
  );
}

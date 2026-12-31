import type { ReactNode } from 'react';
import { cx } from '../lib/cx';

/**
 * The <form> element around a TanStack Form. Validators check the values, so native validation is off.
 * Pass the form's handleSubmit as onSubmit.
 */
export function FormShell({
  onSubmit,
  className,
  children,
}: {
  onSubmit: () => Promise<void>;
  className?: string;
  children: ReactNode;
}) {
  return (
    <form
      className={cx(className, 'space-y-5')}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void onSubmit();
      }}
    >
      {children}
    </form>
  );
}

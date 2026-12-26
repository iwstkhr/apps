import { t, useLanguage } from '../lib/i18n';
import type { AnswerView } from '../lib/types';
import { Button } from './ui';

/** Responses the host can delete. Shows nothing when there are none. */
export function ManagedAnswerList({
  answers,
  disabled,
  onRemove,
}: {
  answers: readonly AnswerView[];
  disabled: boolean;
  onRemove: (answer: AnswerView) => void;
}) {
  useLanguage();
  if (answers.length === 0) return null;

  return (
    <ul className="mt-4 divide-y divide-slate-100 border-t border-slate-100 dark:divide-slate-800 dark:border-slate-800">
      {answers.map((answer) => (
        <li key={answer.id} className="flex items-center justify-between gap-3 py-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{answer.name}</p>
            {answer.message && (
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {answer.message}
              </p>
            )}
          </div>
          <Button variant="ghost" size="sm" disabled={disabled} onClick={() => onRemove(answer)}>
            {t('削除')}
          </Button>
        </li>
      ))}
    </ul>
  );
}

import type { AnswerDraft } from '../lib/answer-draft';
import { cx } from '../lib/cx';
import { formatDateTime } from '../lib/format';
import { t, useLanguage } from '../lib/i18n';
import { type AnswerStatus, type Candidate, STATUS_LABEL, STATUS_MARK } from '../lib/types';

const STATUSES: readonly AnswerStatus[] = ['YES', 'MAYBE', 'NO'];

const SELECTED_CLASS: Record<AnswerStatus, string> = {
  YES: 'bg-emerald-600 text-white ring-emerald-600',
  MAYBE: 'bg-amber-500 text-white ring-amber-500',
  NO: 'bg-slate-500 text-white ring-slate-500',
};

type Choices = AnswerDraft['choices'];

/**
 * Attendance per candidate. Receives the value and change handler of a single TanStack Form field
 * (`choices`), which holds every candidate as one keyed object.
 */
export function ChoicesEditor({
  candidates,
  value,
  onChange,
  disabled = false,
}: {
  candidates: readonly Candidate[];
  value: Choices;
  onChange: (next: Choices) => void;
  disabled?: boolean;
}) {
  useLanguage();

  /** Set every candidate to the same answer (so things like "none work" take one tap). */
  const setAll = (status: AnswerStatus) =>
    onChange(Object.fromEntries(candidates.map((c) => [c.id, status])));

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
          {t('参加できる日時')}
          <span className="ml-1 text-red-600 dark:text-red-400">*</span>
        </p>
        <div className="flex items-center gap-1 text-xs">
          <span className="text-slate-500 dark:text-slate-400">{t('一括:')}</span>
          {STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              disabled={disabled}
              onClick={() => setAll(status)}
              className="rounded px-1.5 py-0.5 text-slate-600 underline-offset-2 hover:underline disabled:opacity-50 dark:text-slate-300"
            >
              {STATUS_MARK[status]}
              {t(STATUS_LABEL[status])}
            </button>
          ))}
        </div>
      </div>

      <ul className="divide-y divide-slate-100 rounded-lg ring-1 ring-slate-200 ring-inset dark:divide-slate-800 dark:ring-slate-800">
        {candidates.map((candidate) => (
          <li
            key={candidate.id}
            className="flex flex-wrap items-center justify-between gap-3 px-3 py-2.5"
          >
            <span className="text-sm text-slate-800 dark:text-slate-100">
              {formatDateTime(candidate.startAt)}
            </span>
            <StatusRadioGroup
              label={t('{0} の出欠', [formatDateTime(candidate.startAt)])}
              value={value[candidate.id] ?? 'MAYBE'}
              onChange={(status) => onChange({ ...value, [candidate.id]: status })}
              disabled={disabled}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

function StatusRadioGroup({
  label,
  value,
  onChange,
  disabled,
}: {
  label: string;
  value: AnswerStatus;
  onChange: (status: AnswerStatus) => void;
  disabled: boolean;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-1">
      {STATUSES.map((status) => {
        const selected = value === status;
        return (
          // biome-ignore lint/a11y/useSemanticElements: builds a radiogroup that keeps the button look, so it uses roles instead of input[type=radio]
          <button
            key={status}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            onClick={() => onChange(status)}
            className={cx(
              'min-w-14 rounded-md px-2.5 py-1.5 text-xs font-medium ring-1 ring-inset transition-colors',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600',
              'disabled:cursor-not-allowed disabled:opacity-60',
              selected
                ? SELECTED_CLASS[status]
                : 'bg-white text-slate-600 ring-slate-300 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700 dark:hover:bg-slate-800',
            )}
          >
            {STATUS_MARK[status]} {t(STATUS_LABEL[status])}
          </button>
        );
      })}
    </div>
  );
}

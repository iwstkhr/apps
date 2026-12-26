import type { AnswerView } from '../lib/types';

/** Messages attached to responses. Shows nothing when no response has one. */
export function AnswerMessages({ answers }: { answers: readonly AnswerView[] }) {
  const withMessage = answers.filter((answer) => answer.message);
  if (withMessage.length === 0) return null;

  return (
    <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
      {withMessage.map((answer) => (
        <li key={answer.id} className="text-sm">
          <span className="font-medium text-slate-700 dark:text-slate-200">{answer.name}</span>
          <span className="mx-1.5 text-slate-300">|</span>
          <span className="whitespace-pre-wrap text-slate-600 dark:text-slate-400">
            {answer.message}
          </span>
        </li>
      ))}
    </ul>
  );
}

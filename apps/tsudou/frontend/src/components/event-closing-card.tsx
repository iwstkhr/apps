import { formatExpiry } from '../lib/format';
import { t, useLanguage } from '../lib/i18n';
import type { EventView } from '../lib/types';
import { Button, Card } from './ui';

/** Close or reopen responses, and delete the event. */
export function EventClosingCard({
  event,
  disabled,
  onToggleClosed,
  onRemove,
}: {
  event: EventView;
  disabled: boolean;
  onToggleClosed: () => void;
  onRemove: () => void;
}) {
  useLanguage();
  return (
    <Card className="space-y-4">
      <h2 className="text-base font-bold">{t('締切と削除')}</h2>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {event.closed
            ? t('締切中です。参加者は回答できません。')
            : t('受付中です。締め切ると新しい回答・編集ができなくなります。')}
        </p>
        <Button variant="secondary" size="sm" disabled={disabled} onClick={onToggleClosed}>
          {event.closed ? t('受付を再開する') : t('回答を締め切る')}
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {t('イベントとすべての回答を削除します。元に戻せません。')}
          <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
            {t('何もしなくても {0} 以降に自動削除されます。', [formatExpiry(event.expiresAt)])}
          </span>
        </p>
        <Button variant="danger" size="sm" disabled={disabled} onClick={onRemove}>
          {t('イベントを削除')}
        </Button>
      </div>
    </Card>
  );
}

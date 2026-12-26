import { useLocation, useParams } from 'react-router';
import { AnswerGrid } from '../components/answer-grid';
import { EventClosingCard } from '../components/event-closing-card';
import { EventEditForm } from '../components/event-edit-form';
import { EventUnavailable } from '../components/event-unavailable';
import { ManageUrlBox, ShareUrlBox } from '../components/event-url-boxes';
import { ManagedAnswerList } from '../components/managed-answer-list';
import { TextLink } from '../components/text-link';
import { Card, MessageCard } from '../components/ui';
import { t, useLanguage } from '../lib/i18n';
import { useManagedEvent } from '../lib/use-managed-event';

export function EventManage() {
  useLanguage();
  const { eventId } = useParams();
  const location = useLocation();
  const {
    event,
    loading,
    error,
    notFound,
    manageToken,
    saving,
    formError,
    saved,
    save,
    toggleClosed,
    removeAnswer,
    removeEvent,
  } = useManagedEvent(eventId, location.hash);

  if (!event) {
    return (
      <EventUnavailable
        loading={loading}
        notFound={notFound}
        error={error}
        notFoundMessage={t('URL が正しいか確認してください。すでに削除された可能性もあります。')}
      />
    );
  }

  if (!manageToken) return <ManageTokenRequired eventId={event.id} />;

  return (
    <div className="space-y-6">
      <Card className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h1 className="text-lg font-bold">{t('イベントの管理')}</h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{event.title}</p>
          </div>
          <TextLink to={`/e/${event.id}`}>{t('参加者から見た画面')}</TextLink>
        </div>

        <ShareUrlBox eventId={event.id} />
        <ManageUrlBox eventId={event.id} manageToken={manageToken} />
      </Card>

      <Card>
        <h2 className="text-base font-bold">{t('内容を編集')}</h2>
        <div className="mt-4">
          {/* Changing key recreates the form when another event is opened */}
          <EventEditForm
            key={event.id}
            event={event}
            saving={saving}
            saved={saved}
            error={formError}
            onSave={(values) => void save(values)}
          />
        </div>
      </Card>

      <Card>
        <h2 className="text-base font-bold">{t('回答状況')}</h2>
        <div className="mt-3">
          <AnswerGrid candidates={event.candidates} answers={event.answers} />
        </div>
        <ManagedAnswerList
          answers={event.answers}
          disabled={saving}
          onRemove={(answer) => void removeAnswer(answer.id, answer.name)}
        />
      </Card>

      <EventClosingCard
        event={event}
        disabled={saving}
        onToggleClosed={() => void toggleClosed()}
        onRemove={() => void removeEvent()}
      />
    </div>
  );
}

function ManageTokenRequired({ eventId }: { eventId: string }) {
  return (
    <MessageCard title={t('管理用 URL が必要です')} align="start" className="space-y-3">
      <p className="text-sm text-slate-600 dark:text-slate-400">
        {t('このイベントを編集するには、作成時に発行された管理用 URL （')}
        <code>#k=...</code>{' '}
        {t(
          'が付いたもの）を開いてください。管理トークンはブラウザに保存しないため、 ページを再読み込みした場合も管理用 URL を開き直す必要があります。',
        )}
      </p>
      <TextLink to={`/e/${eventId}`} className="inline-block">
        {t('イベントページを見る')}
      </TextLink>
    </MessageCard>
  );
}

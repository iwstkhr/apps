import { useLocation, useParams } from 'react-router';
import { AnswerGrid } from '../components/answer-grid';
import { AnswerMessages } from '../components/answer-messages';
import { EventSummary } from '../components/event-summary';
import { EventUnavailable } from '../components/event-unavailable';
import { MyAnswerCard } from '../components/my-answer-card';
import { ShareLinkBox } from '../components/share-link-box';
import { TextLink } from '../components/text-link';
import { Card } from '../components/ui';
import { t, useLanguage } from '../lib/i18n';
import { managePath, shareUrl } from '../lib/urls';
import { usePublicEvent } from '../lib/use-public-event';

export function EventPublic() {
  useLanguage();
  const { eventId } = useParams();
  const location = useLocation();
  const {
    event,
    loading,
    error,
    notFound,
    mine,
    manageToken,
    myAnswer,
    keyIsStale,
    initialDraft,
    submitting,
    formError,
    justSaved,
    save,
    removeMyAnswer,
  } = usePublicEvent(eventId, location.hash);

  if (!event) {
    return (
      <EventUnavailable
        loading={loading}
        notFound={notFound}
        error={error}
        notFoundMessage={t(
          'URL が正しいか確認してください。イベントが削除された可能性もあります。',
        )}
      />
    );
  }

  return (
    <div className="space-y-6">
      <Card className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h1 className="text-xl font-bold">{event.title}</h1>
          {event.closed && (
            <span className="rounded-full bg-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-700 dark:text-slate-200">
              {t('締切済み')}
            </span>
          )}
        </div>
        <EventSummary event={event} />
        {manageToken && (
          <TextLink to={managePath(event.id, manageToken)} className="inline-block">
            {t('このイベントを編集する（管理ページ）')}
          </TextLink>
        )}
      </Card>

      <Card>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-bold">{t('回答状況')}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {event.answers.length} {t('名が回答済み')}
          </p>
        </div>
        <div className="mt-3">
          <AnswerGrid
            candidates={event.candidates}
            answers={event.answers}
            highlightAnswerId={myAnswer?.id ?? null}
          />
        </div>
        <AnswerMessages answers={event.answers} />
      </Card>

      <MyAnswerCard
        event={event}
        mine={mine}
        myAnswer={myAnswer}
        keyIsStale={keyIsStale}
        initialDraft={initialDraft}
        submitting={submitting}
        formError={formError}
        justSaved={justSaved}
        save={save}
        removeMyAnswer={removeMyAnswer}
      />

      <ShareLinkBox label={t('このイベントの共有 URL')} url={shareUrl(event.id)} qrCode />
    </div>
  );
}

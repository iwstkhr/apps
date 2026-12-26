import { t, useLanguage } from '../lib/i18n';
import type { EventView } from '../lib/types';
import { answerEditUrl } from '../lib/urls';
import type { PublicEvent } from '../lib/use-public-event';
import { AnswerForm } from './answer-form';
import { ShareLinkBox } from './share-link-box';
import { Alert, Button, Card } from './ui';

type MyAnswerCardProps = { event: EventView } & Pick<
  PublicEvent,
  | 'mine'
  | 'myAnswer'
  | 'keyIsStale'
  | 'initialDraft'
  | 'submitting'
  | 'formError'
  | 'justSaved'
  | 'save'
  | 'removeMyAnswer'
>;

/** Create, edit, or delete the participant's own response. Only a notice remains once the event is closed. */
export function MyAnswerCard({ event, ...answerState }: MyAnswerCardProps) {
  useLanguage();
  return (
    <Card>
      <h2 className="text-base font-bold">
        {answerState.myAnswer ? t('自分の回答を編集') : t('出欠を回答する')}
      </h2>
      {event.closed ? (
        <div className="mt-3">
          <Alert variant="warning">
            {t('このイベントは締め切られているため、回答できません。')}
          </Alert>
        </div>
      ) : (
        <OpenAnswer event={event} {...answerState} />
      )}
    </Card>
  );
}

function OpenAnswer({
  event,
  mine,
  myAnswer,
  keyIsStale,
  initialDraft,
  submitting,
  formError,
  justSaved,
  save,
  removeMyAnswer,
}: MyAnswerCardProps) {
  return (
    <>
      {justSaved && (
        <div className="mt-3">
          <Alert variant="success">{t('回答を保存しました。')}</Alert>
        </div>
      )}
      {formError && (
        <div className="mt-3">
          <Alert variant="error">{formError}</Alert>
        </div>
      )}
      {keyIsStale && (
        <div className="mt-3">
          <Alert variant="warning">
            {t('回答編集 URL に対応する回答が見つかりません。すでに削除された可能性があります。')}
          </Alert>
        </div>
      )}
      {myAnswer && mine && (
        <div className="mt-3">
          <ShareLinkBox
            label={t('回答編集 URL')}
            description={t(
              'あとで回答を変更・削除するにはこの URL が必要です。ページを閉じる前にブックマークするか自分宛てに送ってください。他の人には共有しないでください。',
            )}
            url={answerEditUrl(event.id, mine)}
            tone="warning"
          />
        </div>
      )}

      <div className="mt-4">
        {/* Changing key recreates the draft when the target changes */}
        <AnswerForm
          key={`${event.id}:${myAnswer?.id ?? 'new'}:${event.candidates.map((c) => c.id).join(',')}`}
          candidates={event.candidates}
          initialDraft={initialDraft}
          onSubmit={(draft) => void save(draft)}
          submitting={submitting}
          mode={myAnswer ? 'edit' : 'create'}
        />
      </div>

      {myAnswer && (
        <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
          <Button
            variant="danger"
            size="sm"
            disabled={submitting}
            onClick={() => void removeMyAnswer()}
          >
            {t('自分の回答を削除')}
          </Button>
        </div>
      )}
    </>
  );
}

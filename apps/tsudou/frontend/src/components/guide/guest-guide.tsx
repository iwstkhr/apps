import { t, useLanguage } from '../../lib/i18n';
import { Alert } from '../ui';
import { Bullets, GuideSection, Screenshot, Step } from './guide-parts';

export function GuestGuide() {
  useLanguage();
  return (
    <GuideSection
      id="guest"
      title={t('イベント参加者の使い方')}
      lead={t(
        '主催者から届いた URL を開いて、出欠を回答するまでの流れです。登録やログインは要りません。',
      )}
    >
      <Step number={1} title={t('共有された URL を開く')}>
        <p>
          {t('主催者から届いた URL を開くと、イベントの内容（参加費・メモなど）が表示されます。')}
        </p>
        <Screenshot
          name="guest-event"
          alt={t(
            'イベントページの上部。イベント名「チーム歓迎会」、参加費 ¥4,000、メモ、自動削除日',
          )}
        />
      </Step>

      <Step number={2} title={t('ほかの人の回答状況を見る')}>
        <p>
          {t(
            '「回答状況」で、ほかの参加者がどの日に参加できるかを確認できます。○ がいちばん多い候補は緑色で「最多」と表示されます。メッセージ付きの回答は表の下に並びます。',
          )}
        </p>
        <Screenshot
          name="guest-status"
          alt={t(
            'イベントページの回答状況。3 名の ○△× が表で表示され、表の下に佐藤 花子さんのメッセージ',
          )}
        />
      </Step>

      <Step number={3} title={t('出欠を回答する')}>
        <p>{t('「出欠を回答する」で次を入力し、「回答する」を押します。')}</p>
        <Bullets>
          <li>
            <strong>{t('お名前')}</strong>
            {t('（必須）: 回答状況の一覧に表示されます。同じイベントで同じ名前は使えません。')}
          </li>
          <li>
            <strong>{t('参加できる日時')}</strong>
            {t(
              ': 候補ごとに「○ 参加」「△ 未定」「× 不参加」を選びます。 右上の「一括」を使うと、すべての候補をまとめて同じ回答にできます。',
            )}
          </li>
          <li>
            <strong>{t('メッセージ')}</strong>
            {t('（任意）: 「遅れて参加します」などの補足を書けます。')}
          </li>
        </Bullets>
        <Screenshot
          name="guest-answer"
          alt={t(
            '回答フォーム。お名前に「田中 健太」、1 つ目と 3 つ目の候補に「○ 参加」、2 つ目に「× 不参加」を選び、メッセージを入力した状態',
          )}
        />
      </Step>

      <Step number={4} title={t('回答編集 URL を控える')}>
        <p>
          {t('回答すると「回答を保存しました。」と表示され、')}
          <strong>{t('回答編集 URL')}</strong>
          {t('が発行されます。あとで回答を変更・削除するにはこの URL が必要です。')}
        </p>
        <Screenshot
          name="guest-answered"
          alt={t(
            '回答後の画面。「回答を保存しました。」の表示と、回答編集 URL のコピー欄、回答内容の編集フォームと「自分の回答を削除」ボタン',
          )}
        />
        <Alert variant="warning" title={t('回答編集 URL は再表示できません')}>
          {t(
            'ページを閉じる前に「コピー」してメモに貼るか、ブックマークしてください。この URL を知っている人はあなたの回答を変更できるので、他の人には共有しないでください。',
          )}
        </Alert>
      </Step>

      <Step number={5} title={t('回答を変更・削除する')}>
        <p>
          {t('控えておいた回答編集 URL を開くと、自分の回答が入った状態のフォームが表示されます。')}
        </p>
        <p>
          {t(
            '内容を直して「回答を更新する」を押すと変更でき、「自分の回答を削除」で回答を取り消せます。',
          )}
        </p>
        <p>{t('回答状況の表では、自分の行に「自分」と表示されます。')}</p>
      </Step>

      <Step number={6} title={t('締め切られた場合')}>
        <p>
          {t(
            '主催者が回答を締め切ると、回答フォームの代わりに次の案内が表示され、新しい回答や変更はできなくなります。',
          )}
        </p>
        <p>{t('回答状況はそのまま見られます。')}</p>
        <Screenshot
          name="guest-closed"
          alt={t(
            '締切後のイベントページ。「このイベントは締め切られているため、回答できません。」という案内',
          )}
        />
      </Step>
    </GuideSection>
  );
}

import { RETENTION_MONTHS } from '@tsudou/shared/limits';
import { t, useLanguage } from '../../lib/i18n';
import { TextLink } from '../text-link';
import { Alert } from '../ui';
import { Bullets, GuideSection, Screenshot, Step } from './guide-parts';

export function HostGuide() {
  useLanguage();
  return (
    <GuideSection
      id="host"
      title={t('イベント管理者（主催者）の使い方')}
      lead={t('イベントを作成し、参加者の回答を見て日程を決めるまでの流れです。')}
    >
      <Step number={1} title={t('イベントを作成する')}>
        <p>
          <TextLink to="/">{t('トップページ')}</TextLink>
          {t('で次の項目を入力し、「イベントを作成して URL を発行」を押します。')}
        </p>
        <Bullets>
          <li>
            <strong>{t('イベント名')}</strong>
            {t('（必須）: 参加者に表示される名前です。')}
          </li>
          <li>
            <strong>{t('日時の候補')}</strong>
            {t(
              '（必須）: 「＋ 候補を追加」で最大 30 件まで追加できます。追加した行には直前の候補の翌日・同じ時刻が入るので、連日の候補も手早く並べられます。',
            )}
          </li>
          <li>
            <strong>{t('参加費')}</strong>・<strong>{t('メモ')}</strong>
            {t('（任意）: 会費や集合場所など、参加者に伝えたいことを書きます。')}
          </li>
        </Bullets>
        <Screenshot
          name="host-create"
          alt={t(
            'イベント作成フォーム。イベント名に「チーム歓迎会」、日時の候補に 3 週ぶんの金曜 19:00、参加費に 4000、メモに会場と会費の案内を入力した状態',
          )}
        />
      </Step>

      <Step number={2} title={t('2 つの URL を控える')}>
        <p>{t('作成が終わると、2 種類の URL が表示されます。')}</p>
        <Bullets>
          <li>
            <strong>{t('共有用 URL')}</strong>
            {t(': 参加者に送る URL です。')}
          </li>
          <li>
            <strong>{t('管理用 URL')}</strong>
            {t(
              ': イベントの編集・締切・削除に使う、主催者だけの URL です。他の人には共有しないでください。',
            )}
          </li>
        </Bullets>
        <Screenshot
          name="host-created"
          alt={t(
            '作成完了画面。共有用 URL と管理用 URL が、それぞれコピー・開く・QR コード・共有ボタン付きで表示されている',
          )}
        />
        <Alert variant="warning" title={t('管理用 URL は再表示できません')}>
          {t(
            'ログインが無いため、管理用 URL を表示できるのはこの画面だけです。ページを閉じる前に「コピー」してメモに貼るか、ブックマークしてください。',
          )}
        </Alert>
      </Step>

      <Step number={3} title={t('共有用 URL を参加者に送る')}>
        <p>
          {t(
            '「コピー」した共有用 URL を、チャットやメールで参加者に送ります。スマートフォンでは「共有」ボタンから直接アプリに送れます。',
          )}
        </p>
        <p>
          {t(
            'その場にいる人には、「QR コード」を押して 10 秒間表示される QR コードを、スマートフォンのカメラで読み取ってもらうこともできます。',
          )}
        </p>
        <p>{t('参加者はログインせずに回答できます。')}</p>
      </Step>

      <Step number={4} title={t('管理ページで回答状況を確認する')}>
        <p>
          {t(
            '管理用 URL を開くと管理ページが表示されます。上部には共有用 URL と管理用 URL がいつでも表示されるので、送り忘れた場合もここからコピーできます。',
          )}
        </p>
        <p>
          {t(
            '管理用 URL の「QR コード」を押して読み取れば、自分のスマートフォンでも管理ページを開けます。',
          )}
        </p>
        <p>{t('「参加者から見た画面」で、参加者と同じイベントページを確認できます。')}</p>
        <Screenshot
          name="host-manage-urls"
          alt={t(
            '管理ページの上部。イベント名「チーム歓迎会」と、共有用 URL・管理用 URL のコピー欄',
          )}
        />
        <p>
          {t(
            '「回答状況」には回答者ごとの ○△× が一覧で表示されます。各候補の見出しに ○△× の人数が出て、○ がいちばん多い候補は緑色で「最多」と示されます。',
          )}
        </p>
        <p>{t('いたずらや重複の回答は、行の右の「削除」で消せます。')}</p>
        <Screenshot
          name="host-manage-answers"
          alt={t(
            '管理ページの回答状況。4 名の回答が並び、○ が 4 人の 3 つ目の候補が「最多」として強調されている。各回答の右に削除ボタン',
          )}
          caption={t('この例では 3 つ目の候補に全員が参加でき、「最多」になっています')}
        />
      </Step>

      <Step number={5} title={t('内容を編集する')}>
        <p>{t('「内容を編集」で、イベント名・候補・参加費・メモをあとから変更できます。')}</p>
        <p>{t('変更は「変更を保存」を押すと参加者の画面にも反映されます。')}</p>
        <Bullets>
          <li>{t('候補を削除すると、その候補への回答も消えます。')}</li>
          <li>{t('候補を追加すると、すでに回答した人のその候補は「△ 未定」になります。')}</li>
        </Bullets>
        <Screenshot
          name="host-manage-edit"
          alt={t(
            '管理ページの内容の編集フォーム。作成時と同じイベント名・候補・参加費・メモの入力欄',
          )}
        />
      </Step>

      <Step number={6} title={t('回答を締め切る・イベントを削除する')}>
        <p>
          {t(
            '日程が決まったら「回答を締め切る」を押します。締切中は参加者が新しく回答したり、回答を変更したりできなくなります。',
          )}
        </p>
        <p>{t('「受付を再開する」でいつでも元に戻せます。')}</p>
        <p>
          {t(
            '「イベントを削除」を押すと、イベントとすべての回答が削除されます（元に戻せません）。',
          )}
        </p>
        <p>
          {t('削除しなくても、作成から')}
          {RETENTION_MONTHS}
          {t('ヶ月後に自動で削除されます。')}
        </p>
        <Screenshot
          name="host-manage-close"
          alt={t(
            '管理ページの締切と削除。「回答を締め切る」ボタンと「イベントを削除」ボタン、自動削除日の案内',
          )}
        />
      </Step>
    </GuideSection>
  );
}

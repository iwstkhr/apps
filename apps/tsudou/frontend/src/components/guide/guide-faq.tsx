import { RETENTION_MONTHS } from '@tsudou/shared/limits';
import type { ReactNode } from 'react';
import { t, useLanguage } from '../../lib/i18n';
import { Card } from '../ui';

export function GuideFaq() {
  useLanguage();
  return (
    <Card className="space-y-4">
      <h2 id="faq" className="scroll-mt-6 text-lg font-bold">
        {t('よくある質問')}
      </h2>
      <dl className="space-y-4 text-sm leading-relaxed">
        <FaqItem question={t('管理用 URL（または回答編集 URL）をなくしました')}>
          <p>
            {t(
              '再発行はできません。共有 PC で他の人に使われないよう、URL に含まれる鍵をブラウザにもサーバにも平文では残していないためです。',
            )}
          </p>
          <p>{t('管理用 URL をなくした場合は、新しくイベントを作り直してください。')}</p>
        </FaqItem>
        <FaqItem question={t('「管理用 URL が必要です」と表示されます')}>
          {t(
            '管理ページを再読み込みすると、鍵が画面から消えるため操作できなくなります。控えておいた管理用 URL（末尾に',
          )}
          <code>#k=...</code> {t('が付いたもの）を開き直してください。')}
        </FaqItem>
        <FaqItem question={t('「この名前はすでに回答済みです」と表示されます')}>
          {t(
            '同じイベントで同じ名前は 1 回しか回答できません。自分の回答を直したい場合は、回答時に控えた回答編集 URL を開いてください。別の人の場合は、名前を少し変えて（名字を足すなど）回答してください。',
          )}
        </FaqItem>
        <FaqItem question={t('イベントページは安全ですか')}>
          <p>
            {t(
              '共有用 URL を知っている人は、ログインせずにイベントの内容と回答状況（お名前・○△×・メッセージ）を見られます。',
            )}
          </p>
          <p>
            {t(
              'URL には推測できないランダムな文字列を使い、検索エンジンにも載らないようにしていますが、URL が転送されればその人も見られます。',
            )}
          </p>
          <p>{t('送る相手に気をつけ、電話番号や住所など知られて困る情報は書かないでください。')}</p>
          <p>
            {t(
              'ページを見られても、イベントや回答を変更されることはありません。 変更には管理用 URL・回答編集 URL に含まれる鍵が必要で、サーバには鍵そのものではなく、元に戻せない形に変換した値だけを保存しています。',
            )}
          </p>
        </FaqItem>
        <FaqItem question={t('データはいつまで残りますか')}>
          <p>
            {t('イベントと回答は、作成から')}
            {RETENTION_MONTHS}
            {t('ヶ月後に自動で削除されます。')}
            {t('編集や回答をしても期限は延びません。')}
          </p>
          <p>{t('削除される日付はイベントページと管理ページに表示されます。')}</p>
        </FaqItem>
      </dl>
    </Card>
  );
}

function FaqItem({ question, children }: { question: string; children: ReactNode }) {
  return (
    <div>
      <dt className="font-semibold">{question}</dt>
      <dd className="mt-1 space-y-2 text-slate-700 dark:text-slate-300">{children}</dd>
    </div>
  );
}

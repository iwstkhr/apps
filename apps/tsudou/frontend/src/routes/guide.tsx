import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { GuestGuide } from '../components/guide/guest-guide';
import { GuideFaq } from '../components/guide/guide-faq';
import { HostGuide } from '../components/guide/host-guide';
import { TextLink } from '../components/text-link';
import { Card } from '../components/ui';
import { t, useLanguage } from '../lib/i18n';

/** The guide page: an introduction and table of contents, followed by the sections in components/guide/. */
export function Guide() {
  useLanguage();
  const { hash } = useLocation();

  // When opened directly, as with /guide#guest, the browser's automatic scrolling finishes before rendering,
  // so scroll to the heading ourselves after rendering
  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
  }, [hash]);

  return (
    <div className="space-y-6">
      <Card className="space-y-3">
        <h1 className="text-lg font-bold">{t('使い方')}</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {t(
            'Tsudou はログイン不要の日程調整ツールです。主催者がイベントを作って URL を送り、参加者はその URL を開いて候補日ごとに ○（参加）/ △（未定）/ ×（不参加）で回答します。',
          )}
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {t(
            'ヘッダーのメニューで「日本語」または「English」を選ぶと、表示言語を切り替えられます。選択はこのブラウザに保存されます。入力したイベント名やメッセージは翻訳されません。',
          )}
        </p>
        <nav aria-label={t('目次')}>
          <ul className="flex flex-wrap gap-x-4 gap-y-1">
            {[
              ['host', t('イベント管理者（主催者）の使い方')],
              ['guest', t('イベント参加者の使い方')],
              ['faq', t('よくある質問')],
            ].map(([id, label]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="text-sm text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {t(
            '画面はサンプルデータ（「チーム歓迎会」の日程調整）で表示した例です。日付や URL は実際の画面と異なります。',
          )}
        </p>
      </Card>

      <HostGuide />
      <GuestGuide />
      <GuideFaq />

      <p className="text-center">
        <TextLink to="/">{t('イベントを作成する')}</TextLink>
      </p>
    </div>
  );
}

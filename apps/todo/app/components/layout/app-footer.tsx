import { t } from '~/lib/i18n';

export function AppFooter() {
  return (
    <footer className="text-xs text-slate-500 dark:text-slate-400">
      <p>
        {t('データはこのブラウザの中 (IndexedDB) にだけ保存され、サーバーには送信されません。')}{' '}
        {t(
          'ブラウザのデータを削除すると TODO も消えるため、定期的にエクスポートしてバックアップしてください。',
        )}
      </p>
      <p className="mt-4 border-t border-slate-200 pt-4 text-center dark:border-slate-800">
        © {new Date().getFullYear()} wasabee.dev. All Rights Reserved.
      </p>
    </footer>
  );
}

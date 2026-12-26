import { t, useLanguage } from '../lib/i18n';
import { NotFoundCard } from './not-found-card';
import { Alert, LoadingBlock } from './ui';

/** Shown in place of an event screen while there is no event to show: loading, not found, or failed to load. */
export function EventUnavailable({
  loading,
  notFound,
  error,
  notFoundMessage,
}: {
  loading: boolean;
  notFound: boolean;
  error: string | null;
  notFoundMessage: string;
}) {
  useLanguage();
  if (loading) return <LoadingBlock />;
  if (notFound) {
    return <NotFoundCard title={t('イベントが見つかりません')} message={notFoundMessage} />;
  }
  return (
    <Alert variant="error" title={t('読み込みに失敗しました')}>
      {error ?? t('不明なエラーが発生しました')}
    </Alert>
  );
}

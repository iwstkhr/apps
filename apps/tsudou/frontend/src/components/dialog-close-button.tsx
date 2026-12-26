import { t, useLanguage } from '../lib/i18n';
import { Button } from './ui';

/** The 「閉じる」 button at the bottom right of a dialog. */
export function DialogCloseButton({ onClick }: { onClick: () => void }) {
  useLanguage();
  return (
    <div className="mt-4 flex justify-end">
      <Button type="button" size="sm" variant="secondary" onClick={onClick}>
        {t('閉じる')}
      </Button>
    </div>
  );
}

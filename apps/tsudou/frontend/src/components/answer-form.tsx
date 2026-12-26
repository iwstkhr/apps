import { useForm } from '@tanstack/react-form';
import { LIMITS } from '@tsudou/shared/limits';
import type { AnswerDraft } from '../lib/answer-draft';
import { validateMessageValue, validateNameValue } from '../lib/form-validators';
import { t, useLanguage } from '../lib/i18n';
import type { Candidate } from '../lib/types';
import { ChoicesEditor } from './choices-editor';
import { TextareaField, TextField } from './text-field';
import { Button } from './ui';

/**
 * TanStack Form holds the draft state.
 * When the target changes (another event, or whether the user has a response), the caller changes the key
 * to recreate it and swap in new initial values. No setState in a parent effect is needed.
 */
export function AnswerForm({
  candidates,
  initialDraft,
  onSubmit,
  submitting,
  mode,
}: {
  candidates: readonly Candidate[];
  initialDraft: AnswerDraft;
  onSubmit: (draft: AnswerDraft) => void;
  submitting: boolean;
  mode: 'create' | 'edit';
}) {
  useLanguage();
  const form = useForm({
    defaultValues: initialDraft,
    onSubmit: ({ value }) => onSubmit(value),
  });

  return (
    <form
      className="space-y-5"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.Field name="name" validators={{ onChange: ({ value }) => validateNameValue(value) }}>
        {(field) => (
          <TextField
            field={field}
            label={t('お名前')}
            required
            hint={t('一覧に表示されます。')}
            maxLength={LIMITS.nameMax}
            autoComplete="name"
            placeholder={t('山田 太郎')}
            disabled={submitting}
          />
        )}
      </form.Field>

      <form.Field name="choices">
        {(field) => (
          <ChoicesEditor
            candidates={candidates}
            value={field.state.value}
            onChange={field.handleChange}
            disabled={submitting}
          />
        )}
      </form.Field>

      <form.Field
        name="message"
        validators={{ onChange: ({ value }) => validateMessageValue(value) }}
      >
        {(field) => (
          <TextareaField
            field={field}
            label={t('メッセージ (任意)')}
            hint={t('遅れて参加する、などの補足があれば。')}
            rows={3}
            maxLength={LIMITS.messageMax}
            placeholder={t('20時から合流します')}
            disabled={submitting}
          />
        )}
      </form.Field>

      {/* Block submission while validation errors remain (it can be pressed while untouched, and pressing runs validation) */}
      <form.Subscribe selector={(state) => state.canSubmit}>
        {(canSubmit) => (
          <Button type="submit" loading={submitting} disabled={!canSubmit}>
            {mode === 'create' ? t('回答する') : t('回答を更新する')}
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}

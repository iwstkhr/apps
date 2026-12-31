import { t } from '~/lib/i18n';

interface LabelOptionsProps<T extends string> {
  values: readonly T[];
  /** The Japanese label of each value */
  labels: Record<T, string>;
}

/** The options of a select for a fixed set of values, such as statuses or priorities. */
export function LabelOptions<T extends string>({ values, labels }: LabelOptionsProps<T>) {
  return values.map((value) => (
    <option key={value} value={value}>
      {t(labels[value])}
    </option>
  ));
}

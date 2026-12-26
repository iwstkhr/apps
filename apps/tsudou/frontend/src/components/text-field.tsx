import type { AnyFieldApi } from '@tanstack/react-form';
import type { ChangeEvent, ComponentProps } from 'react';
import { fieldError } from './field-error';
import { Field, Input, Textarea } from './ui';

/** Props set from the TanStack Form field, so callers cannot override them. */
type ControlledProps = 'id' | 'name' | 'value' | 'onBlur' | 'onChange';

type TextFieldProps<Control extends typeof Input | typeof Textarea> = Omit<
  ComponentProps<Control>,
  ControlledProps | 'required'
> & {
  /** The field given by <form.Field>. Its value must be a string. */
  field: AnyFieldApi;
  label: string;
  hint?: string;
  /** Only shows the mark. Validators check the value, so the native attribute is not set. */
  required?: boolean;
};

const labelProps = (field: AnyFieldApi) => ({
  htmlFor: field.name,
  error: fieldError(field.state.meta),
});

const controlProps = (field: AnyFieldApi) => ({
  id: field.name,
  name: field.name,
  value: field.state.value as string,
  onBlur: field.handleBlur,
  onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    field.handleChange(e.target.value),
});

/** A single-line text input connected to a TanStack Form field, with its label, hint, and error. */
export function TextField({
  field,
  label,
  hint,
  required,
  ...props
}: TextFieldProps<typeof Input>) {
  return (
    <Field label={label} hint={hint} required={required} {...labelProps(field)}>
      <Input {...props} {...controlProps(field)} />
    </Field>
  );
}

/** The multi-line version of TextField. */
export function TextareaField({
  field,
  label,
  hint,
  required,
  ...props
}: TextFieldProps<typeof Textarea>) {
  return (
    <Field label={label} hint={hint} required={required} {...labelProps(field)}>
      <Textarea {...props} {...controlProps(field)} />
    </Field>
  );
}

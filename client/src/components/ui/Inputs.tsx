import { InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes, forwardRef } from "react";

interface FieldProps {
  label?: string;
  error?: string;
  required?: boolean;
  hint?: string;
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement>, FieldProps {}
interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, FieldProps {}
interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement>, FieldProps {}

function FieldWrapper({ label, error, required, hint, children }: FieldProps & { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <span className="text-xs text-red-600">{error}</span>
      ) : hint ? (
        <span className="text-xs text-gray-400">{hint}</span>
      ) : null}
    </div>
  );
}

export const TextInput = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, required, hint, className = "", ...props }, ref) => (
    <FieldWrapper label={label} error={error} required={required} hint={hint}>
      <input
        ref={ref}
        className={`input-base ${error ? "border-red-400 focus:ring-red-500/30" : ""} ${className}`}
        {...props}
      />
    </FieldWrapper>
  )
);
TextInput.displayName = "TextInput";

export const NumberInput = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, required, hint, className = "", ...props }, ref) => (
    <FieldWrapper label={label} error={error} required={required} hint={hint}>
      <input ref={ref} type="number" className={`input-base ${error ? "border-red-400" : ""} ${className}`} {...props} />
    </FieldWrapper>
  )
);
NumberInput.displayName = "NumberInput";

export const DateInput = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, required, hint, className = "", ...props }, ref) => (
    <FieldWrapper label={label} error={error} required={required} hint={hint}>
      <input ref={ref} type="date" className={`input-base ${error ? "border-red-400" : ""} ${className}`} {...props} />
    </FieldWrapper>
  )
);
DateInput.displayName = "DateInput";

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, required, hint, className = "", ...props }, ref) => (
    <FieldWrapper label={label} error={error} required={required} hint={hint}>
      <textarea ref={ref} rows={3} className={`input-base ${error ? "border-red-400" : ""} ${className}`} {...props} />
    </FieldWrapper>
  )
);
Textarea.displayName = "Textarea";

export const SelectInput = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, required, hint, className = "", children, ...props }, ref) => (
    <FieldWrapper label={label} error={error} required={required} hint={hint}>
      <select ref={ref} className={`input-base ${error ? "border-red-400" : ""} ${className}`} {...props}>
        {children}
      </select>
    </FieldWrapper>
  )
);
SelectInput.displayName = "SelectInput";

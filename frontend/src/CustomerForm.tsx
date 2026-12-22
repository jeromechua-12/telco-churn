import type { FieldErrors } from './api'
import { fieldGroups, type Field, type FormValues } from './fields'

type FieldInputProps = {
  field: Field
  value: string
  error?: string
  onChange: (value: string) => void
}

function FieldInput({ field, value, error, onChange }: FieldInputProps) {
  const { name, label, options, hint, optional } = field
  const errorId = `${name}-error`
  const shared = {
    id: name,
    value,
    // the native required attribute would block submitting and show browser popups instead
    'aria-required': !optional,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? errorId : undefined,
  }

  return (
    <div className="field">
      <label htmlFor={name}>
        {label}
        {!optional && <span className="required"> *</span>}
      </label>
      {error && (
        <span id={errorId} className="error">
          {/* a dropdown can only be invalid when nothing is selected */}
          {options ? 'This field is required' : error}
        </span>
      )}
      {options ? (
        <select {...shared} onChange={(e) => onChange(e.target.value)}>
          <option value="" disabled>
            Select…
          </option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        // type="number" would turn invalid text into "", hiding it from the backend's validation
        <input
          {...shared}
          inputMode="decimal"
          autoComplete="off"
          placeholder={hint}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  )
}

type CustomerFormProps = {
  values: FormValues
  errors: FieldErrors
  onChange: (name: string, value: string) => void
  onSubmit: () => void
}

function CustomerForm({ values, errors, onChange, onSubmit }: CustomerFormProps) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
      }}
    >
      <p className="required-note">
        <span className="required">*</span> Required field
      </p>
      {fieldGroups.map(({ title, fields }) => (
        <fieldset key={title} className="field-group">
          <legend>{title}</legend>
          {fields.map((field) => (
            <FieldInput
              key={field.name}
              field={field}
              value={values[field.name]}
              error={errors[field.name]}
              onChange={(value) => onChange(field.name, value)}
            />
          ))}
        </fieldset>
      ))}
      <button type="submit" className="primary">
        Predict
      </button>
    </form>
  )
}

export default CustomerForm

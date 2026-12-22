import { fieldGroups, type Field, type FormValues } from './fields'

type FieldInputProps = {
  field: Field
  value: string
  onChange: (value: string) => void
}

function FieldInput({ field, value, onChange }: FieldInputProps) {
  const { name, label, options, hint } = field

  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {options ? (
        <select id={name} value={value} onChange={(e) => onChange(e.target.value)}>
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
          id={name}
          inputMode="decimal"
          autoComplete="off"
          placeholder={hint}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  )
}

type CustomerFormProps = {
  values: FormValues
  onChange: (name: string, value: string) => void
}

function CustomerForm({ values, onChange }: CustomerFormProps) {
  return (
    <form onSubmit={(e) => e.preventDefault()}>
      {fieldGroups.map(({ title, fields }) => (
        <fieldset key={title} className="field-group">
          <legend>{title}</legend>
          {fields.map((field) => (
            <FieldInput
              key={field.name}
              field={field}
              value={values[field.name]}
              onChange={(value) => onChange(field.name, value)}
            />
          ))}
        </fieldset>
      ))}
    </form>
  )
}

export default CustomerForm

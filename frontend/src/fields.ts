type Option = { value: string; label: string }

export type Field = {
  name: string
  label: string
  options?: Option[] // a field without options is a number typed by the user
  hint?: string
  optional?: boolean
}

const choices = (...values: string[]): Option[] =>
  values.map((value) => ({ value, label: value }))

const yesNo = choices('Yes', 'No')
const internetAddOn = choices('Yes', 'No', 'No internet service')

// Names and option values must match the Customer model in backend/src/schema.py
export const fieldGroups: { title: string; fields: Field[] }[] = [
  {
    title: 'Customer',
    fields: [
      { name: 'gender', label: 'Gender', options: choices('Female', 'Male') },
      {
        name: 'SeniorCitizen',
        label: 'Senior citizen',
        options: [
          { value: '1', label: 'Yes' },
          { value: '0', label: 'No' },
        ],
      },
      { name: 'Partner', label: 'Partner', options: yesNo },
      { name: 'Dependents', label: 'Dependents', options: yesNo },
    ],
  },
  {
    title: 'Services',
    fields: [
      { name: 'PhoneService', label: 'Phone service', options: yesNo },
      {
        name: 'MultipleLines',
        label: 'Multiple lines',
        options: choices('Yes', 'No', 'No phone service'),
      },
      {
        name: 'InternetService',
        label: 'Internet service',
        options: choices('DSL', 'Fiber optic', 'No'),
      },
      { name: 'OnlineSecurity', label: 'Online security', options: internetAddOn },
      { name: 'OnlineBackup', label: 'Online backup', options: internetAddOn },
      { name: 'DeviceProtection', label: 'Device protection', options: internetAddOn },
      { name: 'TechSupport', label: 'Tech support', options: internetAddOn },
      { name: 'StreamingTV', label: 'Streaming TV', options: internetAddOn },
      { name: 'StreamingMovies', label: 'Streaming movies', options: internetAddOn },
    ],
  },
  {
    title: 'Billing',
    fields: [
      { name: 'tenure', label: 'Tenure (months)' },
      {
        name: 'Contract',
        label: 'Contract',
        options: choices('Month-to-month', 'One year', 'Two year'),
      },
      { name: 'PaperlessBilling', label: 'Paperless billing', options: yesNo },
      {
        name: 'PaymentMethod',
        label: 'Payment method',
        options: choices(
          'Electronic check',
          'Mailed check',
          'Bank transfer (automatic)',
          'Credit card (automatic)',
        ),
      },
      { name: 'MonthlyCharges', label: 'Monthly charges' },
      {
        name: 'TotalCharges',
        label: 'Total charges',
        hint: 'Can be blank if tenure is 0',
        optional: true,
      },
    ],
  },
]

export type FormValues = Record<string, string>

export const emptyValues: FormValues = Object.fromEntries(
  fieldGroups.flatMap(({ fields }) => fields.map(({ name }) => [name, ''])),
)

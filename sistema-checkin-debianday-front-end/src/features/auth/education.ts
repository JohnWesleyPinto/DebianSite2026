export const educationLevelValues = [
  'FUNDAMENTAL_INCOMPLETO',
  'FUNDAMENTAL_COMPLETO',
  'MEDIO_INCOMPLETO',
  'MEDIO_COMPLETO',
  'SUPERIOR_INCOMPLETO',
  'SUPERIOR_COMPLETO',
  'POS_GRADUACAO',
  'MESTRADO',
  'DOUTORADO',
] as const

export type EducationLevel = (typeof educationLevelValues)[number]

export const educationOptions: Array<{ value: EducationLevel; label: string }> = [
  { value: 'FUNDAMENTAL_INCOMPLETO', label: 'Ensino fundamental incompleto' },
  { value: 'FUNDAMENTAL_COMPLETO', label: 'Ensino fundamental completo' },
  { value: 'MEDIO_INCOMPLETO', label: 'Ensino medio incompleto' },
  { value: 'MEDIO_COMPLETO', label: 'Ensino medio completo' },
  { value: 'SUPERIOR_INCOMPLETO', label: 'Ensino superior incompleto' },
  { value: 'SUPERIOR_COMPLETO', label: 'Ensino superior completo' },
  { value: 'POS_GRADUACAO', label: 'Pos-graduacao' },
  { value: 'MESTRADO', label: 'Mestrado' },
  { value: 'DOUTORADO', label: 'Doutorado' },
]

export function educationLabel(value?: string | null) {
  return educationOptions.find((option) => option.value === value)?.label || value || ''
}

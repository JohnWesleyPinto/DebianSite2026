export const onlyDigits = (value: string) => value.replace(/\D/g, '')

export const isValidCpf = (value: string) => {
  const cpf = onlyDigits(value).split('').map(Number)

  if (cpf.length !== 11 || new Set(cpf).size === 1) return false

  let sum = cpf.slice(0, 9).reduce((total, digit, index) => total + digit * (10 - index), 0)
  let digit = (sum * 10) % 11
  if (digit === 10 || digit === 11) digit = 0
  if (digit !== cpf[9]) return false

  sum = cpf.slice(0, 10).reduce((total, digit, index) => total + digit * (11 - index), 0)
  digit = (sum * 10) % 11
  if (digit === 10 || digit === 11) digit = 0

  return digit === cpf[10]
}

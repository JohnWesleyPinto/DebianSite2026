import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().min(1, 'O e-mail é obrigatório').email('E-mail inválido'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
})

export type LoginInput = z.infer<typeof loginSchema>

export const registerSchema = z.object({
  name: z
    .string()
    .min(1, 'O nome é obrigatório')
    .max(100, 'O nome deve ter no máximo 100 caracteres'),
  email: z
    .string()
    .min(1, 'O e-mail é obrigatório')
    .email('E-mail inválido')
    .max(100, 'O e-mail deve ter no máximo 100 caracteres'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
  role: z.enum(['PARTICIPANT', 'ORGANIZER', 'SUPPORT', 'CREDENCIADOR', 'ADMIN']).optional(),
  contato: z
    .string()
    .min(1, 'O contato é obrigatório')
    .max(100, 'O contato deve ter no máximo 100 caracteres'),
  telefone: z
    .string()
    .min(1, 'O telefone é obrigatório')
    .max(15, 'O telefone deve ter no máximo 15 caracteres'),
  cpf: z
    .string()
    .max(14, 'O CPF deve ter no máximo 14 caracteres')
    .optional()
    .or(z.literal('')),
  cidade: z
    .string()
    .min(1, 'A cidade é obrigatória')
    .max(100, 'A cidade deve ter no máximo 100 caracteres'),
  idade: z.preprocess(
    (val) => (val === '' || val === null || val === undefined ? undefined : Number(val)),
    z.number({ required_error: 'A idade é obrigatória', invalid_type_error: 'A idade deve ser um número' }).min(1, 'A idade é obrigatória')
  ),
  escolaridade: z
    .string()
    .min(1, 'A escolaridade é obrigatória')
    .max(100, 'A escolaridade deve ter no máximo 100 caracteres'),
  campus: z
    .string()
    .min(1, 'O campus é obrigatório')
    .max(100, 'O campus deve ter no máximo 100 caracteres'),
  sigaa: z.boolean().default(false),
  lgpdAccepted: z.boolean().default(false),
})

export type RegisterInput = z.infer<typeof registerSchema>

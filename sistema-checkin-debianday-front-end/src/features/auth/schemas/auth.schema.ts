import { z } from 'zod'
import { isValidCpf } from '@/lib/cpf'
import { educationLevelValues } from '../education'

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
  // Campo 'role' removido — sempre PARTICIPANT (definido no back-end)
  contato: z
    .string()
    .max(100, 'O contato deve ter no máximo 100 caracteres')
    .optional()
    .or(z.literal('')),
  telefone: z
    .string()
    .min(1, 'O telefone é obrigatório')
    .max(15, 'O telefone deve ter no máximo 15 caracteres'),
  // CPF agora é obrigatório
  cpf: z
    .string()
    .min(11, 'O CPF deve ter pelo menos 11 dígitos')
    .max(14, 'O CPF deve ter no máximo 14 caracteres')
    .refine(isValidCpf, 'CPF inválido'),
  cidade: z
    .string()
    .min(1, 'A cidade é obrigatória')
    .max(100, 'A cidade deve ter no máximo 100 caracteres'),
  idade: z.number(),
  escolaridade: z.enum(educationLevelValues),
  college: z.string(),
  company: z.string().optional().or(z.literal('')),
  sigaa: z.boolean().default(false),
  lgpdAccepted: z.boolean().default(false),
  optInNetworking: z.boolean().default(false),
  optInNewsletter: z.boolean().default(false),
})

export type RegisterInput = z.infer<typeof registerSchema>

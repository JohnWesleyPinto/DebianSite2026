import { z } from 'zod'

export const activitySchema = z.object({
  eventId: z.number().positive('ID do evento inválido'),
  title: z
    .string()
    .min(1, 'O título é obrigatório')
    .max(200, 'O título deve ter no máximo 200 caracteres'),
  description: z.string().min(1, 'A descrição é obrigatória'),
  speaker: z.string().min(1, 'O palestrante/responsável é obrigatório'),
  startDateTime: z.string().min(1, 'A data/hora de início é obrigatória'),
  endDateTime: z.string().min(1, 'A data/hora de término é obrigatória'),
  location: z.string().min(1, 'A localização é obrigatória'),
  maxCapacity: z
    .number()
    .int()
    .positive('A capacidade máxima deve ser um número inteiro positivo'),
  type: z.enum(['WORKSHOP', 'PALESTRA', 'MINICURSO']),
  status: z.enum(['OPEN', 'BLOCKED']),
})

export type ActivityInput = z.infer<typeof activitySchema>

export const activityRegistrationSchema = z.object({
  activityId: z.number().positive('ID da atividade inválido'),
  ticketId: z.number().positive('ID do ingresso inválido'),
  registeredAt: z.string().min(1, 'A data de registro é obrigatória'),
})

export type ActivityRegistrationInput = z.infer<
  typeof activityRegistrationSchema
>

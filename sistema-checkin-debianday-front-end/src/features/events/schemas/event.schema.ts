import { z } from 'zod'

export const eventSchema = z.object({
  organizerId: z.number().positive('ID do organizador inválido'),
  title: z
    .string()
    .min(1, 'O título é obrigatório')
    .max(200, 'O título deve ter no máximo 200 caracteres'),
  description: z.string().min(1, 'A descrição é obrigatória'),
  location: z.string().min(1, 'A localização é obrigatória'),
  startDateTime: z.string().min(1, 'A data/hora de início é obrigatória'),
  endDateTime: z.string().min(1, 'A data/hora de término é obrigatória'),
  status: z
    .enum(['DRAFT', 'PUBLISHED', 'COMPLETED', 'CANCELLED']),
})

export type EventInput = z.infer<typeof eventSchema>

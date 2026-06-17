import { z } from 'zod'

export const ticketSchema = z.object({
  ticketCategoryId: z.number().positive('ID da categoria de ingresso inválido'),
  participantId: z.number().positive('ID do participante inválido'),
  status: z
    .enum(['ISSUED', 'USED', 'USED_OUT', 'CANCELLED', 'REFUNDED']),
  qrCodePayload: z.string().optional(),
  purchasedAt: z.string().min(1, 'A data de compra é obrigatória'),
})

export type TicketInput = z.infer<typeof ticketSchema>

export const ticketCategorySchema = z.object({
  eventId: z.number().positive('ID do evento inválido'),
  name: z
    .string()
    .min(1, 'O nome da categoria é obrigatório')
    .max(100, 'O nome deve ter no máximo 100 caracteres'),
  price: z.number().min(0, 'O preço não pode ser negativo'),
  maxCapacity: z
    .number()
    .int()
    .positive('A capacidade máxima deve ser um número inteiro positivo'),
  soldQuantity: z
    .number()
    .int()
    .min(0, 'A quantidade vendida não pode ser negativa'),
})

export type TicketCategoryInput = z.infer<typeof ticketCategorySchema>

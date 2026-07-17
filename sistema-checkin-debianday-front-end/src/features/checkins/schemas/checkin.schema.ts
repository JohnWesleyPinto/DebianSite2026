import { z } from 'zod'
import { isValidCpf } from '@/lib/cpf'

export const checkInRecordSchema = z.object({
  ticketId: z.number().positive('ID do ingresso inválido'),
  scannedByUserId: z.number().positive('ID do operador de check-in inválido'),
  activityId: z
    .number()
    .positive('ID da atividade inválido')
    .optional()
    .nullable(),
  timestamp: z.string().min(1, 'O carimbo de data/hora é obrigatório'),
  type: z.enum(['CHECK_IN', 'CHECK_OUT']).default('CHECK_IN'),
  success: z.boolean().default(true),
  failureReason: z.string().optional().nullable(),
})

export type CheckInRecordInput = z.infer<typeof checkInRecordSchema>

export const checkInScanSchema = z.object({
  ticketId: z
    .number()
    .positive('ID do ingresso inválido')
    .optional()
    .nullable(),
  activityId: z
    .number()
    .positive('ID da atividade inválido')
    .optional()
    .nullable(),
  scannedByUserId: z
    .number()
    .positive('ID do operador de check-in inválido')
    .optional()
    .nullable(),
  type: z.enum(['CHECK_IN', 'CHECK_OUT']).default('CHECK_IN'),
  cpf: z
    .string()
    .max(14, 'O CPF deve ter no máximo 14 caracteres')
    .refine((value) => !value || isValidCpf(value), 'CPF inválido')
    .optional()
    .nullable()
    .or(z.literal('')),
})

export type CheckInScanInput = z.infer<typeof checkInScanSchema>

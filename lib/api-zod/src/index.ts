import { z } from "zod";

export const LoginSchema = z.object({ email: z.string().email(), password: z.string().min(6) });
export type LoginDTO = z.infer<typeof LoginSchema>;
export const RegisterSchema = z.object({ name: z.string().min(2), email: z.string().email(), password: z.string().min(6), role: z.enum(["admin","staff"]).optional() });
export const CreateCustomerSchema = z.object({ fullName: z.string().min(2), email: z.string().email(), phone: z.string().min(7), address: z.string().optional(), idNumber: z.string().min(3), notes: z.string().optional() });
export type CreateCustomerDTO = z.infer<typeof CreateCustomerSchema>;
export const CreateEquipmentSchema = z.object({ name: z.string().min(2), category: z.string().min(2), serialNumber: z.string().min(2), dailyRate: z.coerce.number().positive(), status: z.enum(["AVAILABLE","BOOKED","RENTED","MAINTENANCE"]).optional(), description: z.string().optional() });
export type CreateEquipmentDTO = z.infer<typeof CreateEquipmentSchema>;
export const CreateRentalSchema = z.object({ customerId: z.string().uuid(), startDate: z.coerce.date(), endDate: z.coerce.date(), equipmentIds: z.array(z.string().uuid()).min(1), notes: z.string().optional() });
export type CreateRentalDTO = z.infer<typeof CreateRentalSchema>;
export const ReturnEquipmentSchema = z.object({ damageDetected: z.boolean().default(false), damageNotes: z.string().optional() });
export type ReturnEquipmentDTO = z.infer<typeof ReturnEquipmentSchema>;
export const CreateMaintenanceSchema = z.object({ equipmentId: z.string().uuid(), issue: z.string().min(3), repairDate: z.coerce.date().optional(), assignedTechnician: z.string().optional(), notes: z.string().optional() });
export type CreateMaintenanceDTO = z.infer<typeof CreateMaintenanceSchema>;
export const RevenueReportQuery = z.object({ from: z.coerce.date().optional(), to: z.coerce.date().optional(), groupBy: z.enum(["day","week","month"]).default("month") });
export const UpdateMaintenanceSchema = z.object({ repairStatus: z.enum(["PENDING","IN_PROGRESS","COMPLETED"]).optional(), repairDate: z.coerce.date().optional(), assignedTechnician: z.string().optional(), notes: z.string().optional() });
export { z };

import { eq, and, or, ilike, desc, sql } from "drizzle-orm";
import { db } from "../index";
import { equipment, rentals, rentalItems } from "../schema";
import type { NewEquipment } from "../schema";

export async function createEquipment(data: NewEquipment) {
  return db.insert(equipment).values(data).returning();
}
export async function getEquipment(id: string) {
  const result = await db.select().from(equipment).where(eq(equipment.id, id)).limit(1);
  return result[0] || null;
}
export async function listEquipment(q?: string, page = 1, pageSize = 50) {
  const offset = (page - 1) * pageSize;
  const where = q ? or(ilike(equipment.name, `%${q}%`), ilike(equipment.category, `%${q}%`), ilike(equipment.serialNumber, `%${q}%`)) : undefined;
  const [items, countRow] = await Promise.all([
    db.select().from(equipment).where(where).orderBy(desc(equipment.createdAt)).limit(pageSize).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(equipment).where(where),
  ]);
  return { items, total: Number(countRow[0]?.count || 0) };
}
export async function updateEquipment(id: string, data: Partial<NewEquipment>) {
  return db.update(equipment).set(data).where(eq(equipment.id, id)).returning();
}
export async function deleteEquipment(id: string) {
  return db.delete(equipment).where(eq(equipment.id, id)).returning();
}
export async function findEquipmentBySerial(serialNumber: string) {
  const result = await db.select().from(equipment).where(eq(equipment.serialNumber, serialNumber)).limit(1);
  return result[0] || null;
}

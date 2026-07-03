import { and, eq, desc } from "drizzle-orm";
import { db } from "../index";
import { equipment, maintenanceLogs } from "../schema";
import type { NewMaintenanceLog } from "../schema";

export async function createMaintenanceLog(data: NewMaintenanceLog) {
  return db.insert(maintenanceLogs).values(data).returning();
}
export async function updateMaintenanceLog(id: string, data: Partial<NewMaintenanceLog>) {
  return db.update(maintenanceLogs).set(data).where(eq(maintenanceLogs.id, id)).returning();
}
export async function listMaintenanceLogs(page = 1, pageSize = 50) {
  const offset = (page - 1) * pageSize;
  const [items, countRow] = await Promise.all([
    db.select().from(maintenanceLogs).orderBy(desc(maintenanceLogs.createdAt)).limit(pageSize).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(maintenanceLogs),
  ]);
  return { items, total: Number(countRow[0]?.count || 0) };
}
export async function getMaintenanceLog(id: string) {
  const r = await db.select().from(maintenanceLogs).where(eq(maintenanceLogs.id, id)).limit(1);
  return r[0] || null;
}
export async function completeMaintenance(id: string, equipmentId: string) {
  return db.transaction(async (tx) => {
    await tx.update(maintenanceLogs).set({ repairStatus: "COMPLETED", repairDate: new Date() }).where(eq(maintenanceLogs.id, id));
    await tx.update(equipment).set({ status: "AVAILABLE" }).where(eq(equipment.id, equipmentId));
    const r = await tx.select().from(maintenanceLogs).where(eq(maintenanceLogs.id, id)).limit(1);
    return r[0] || null;
  });
}

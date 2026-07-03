import { and, eq, gt, lt, sql } from "drizzle-orm";
import { db } from "../index";
import { equipment, equipmentStatusEnum, rentals, rentalItems } from "../schema";

// Returns equipment IDs that are unavailable for the given date range (active rentals + under maintenance)
export async function getBlockedEquipmentIds(startDate: Date, endDate: Date, excludeRentalId?: string): Promise<string[]> {
  const blockedByRental = (excludeRentalId
    ? db.select({ equipmentId: rentalItems.equipmentId }).from(rentalItems)
        .innerJoin(rentals, eq(rentalItems.rentalId, rentals.id))
        .where(
          and(
            eq(rentals.status, "ACTIVE"),
            ne(rentals.id, excludeRentalId),
            // overlap: rental.startDate < endDate AND rental.endDate > startDate
            sql`${rentals.startDate} < ${endDate}`,
            sql`${rentals.endDate} > ${startDate}`,
          ),
        )
    : db.select({ equipmentId: rentalItems.equipmentId }).from(rentalItems)
        .innerJoin(rentals, eq(rentalItems.rentalId, rentals.id))
        .where(
          and(
            eq(rentals.status, "ACTIVE"),
            sql`${rentals.startDate} < ${endDate}`,
            sql`${rentals.endDate} > ${startDate}`,
          ),
        ));

  const rows = await blockedByRental;
  const ids = rows.map((r) => r.equipmentId);

  const maintenanceBlocked = await db.select({ equipmentId: equipment.id }).from(equipment).where(eq(equipment.status, "MAINTENANCE"));
  for (const row of maintenanceBlocked) {
    if (!ids.includes(row.equipmentId)) ids.push(row.equipmentId);
  }
  return ids;
}

export async function getAvailableEquipment(startDate: Date, endDate: Date) {
  const blocked = await getBlockedEquipmentIds(startDate, endDate);
  if (blocked.length === 0) {
    return db.select().from(equipment).where(eq(equipment.status, "AVAILABLE"));
  }
  return db.select().from(equipment).where(and(eq(equipment.status, "AVAILABLE"), sql`${equipment.id} NOT IN ${blocked}`));
}

export async function checkAvailability(equipmentIds: string[], startDate: Date, endDate: Date): Promise<{ available: boolean; blocked?: string[] }> {
  const blocked = await getBlockedEquipmentIds(startDate, endDate);
  const notAvailable = equipmentIds.filter((id) => blocked.includes(id));
  return { available: notAvailable.length === 0, blocked: notAvailable };
}

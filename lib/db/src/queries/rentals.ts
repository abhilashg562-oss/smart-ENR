import { eq, and, or, desc, sql } from "drizzle-orm";
import { db } from "../index";
import { rentals, rentalItems, customers, equipment } from "../schema";
import type { NewRental, Rental, NewRentalItem } from "../schema";

export async function createRental(data: NewRental, items: NewRentalItem[]): Promise<Rental> {
  return db.transaction(async (tx) => {
    const [rental] = await tx.insert(rentals).values(data).returning();
    await tx.insert(rentalItems).values(items.map((item) => ({ ...item, rentalId: rental.id })));
    return rental;
  });
}
export async function getRental(id: string) {
  const r = await db.select().from(rentals).where(eq(rentals.id, id)).limit(1);
  return r[0] || null;
}
export async function listRentals(page = 1, pageSize = 25) {
  const offset = (page - 1) * pageSize;
  const [items, countRow] = await Promise.all([
    db.select().from(rentals).orderBy(desc(rentals.createdAt)).limit(pageSize).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(rentals),
  ]);
  return { items, total: Number(countRow[0]?.count || 0) };
}
export async function updateRental(id: string, data: Partial<NewRental>) {
  return db.update(rentals).set(data).where(eq(rentals.id, id)).returning();
}
export async function getRentalItems(rentalId: string) {
  return db.select().from(rentalItems).where(eq(rentalItems.rentalId, rentalId));
}

import { eq, and, or, ilike, desc, sql } from "drizzle-orm";
import { db } from "../index";
import { customers } from "../schema";
import type { NewCustomer } from "../schema";

export async function createCustomer(data: NewCustomer) {
  return db.insert(customers).values(data).returning();
}
export async function getCustomer(id: string) {
  const r = await db.select().from(customers).where(eq(customers.id, id)).limit(1);
  return r[0] || null;
}
export async function listCustomers(q?: string, page = 1, pageSize = 25) {
  const offset = (page - 1) * pageSize;
  const where = q ? or(ilike(customers.fullName, `%${q}%`), ilike(customers.email, `%${q}%`), ilike(customers.phone, `%${q}%`)) : undefined;
  const [items, countRow] = await Promise.all([
    db.select().from(customers).where(where).orderBy(desc(customers.createdAt)).limit(pageSize).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(customers).where(where),
  ]);
  return { items, total: Number(countRow[0]?.count || 0) };
}
export async function updateCustomer(id: string, data: Partial<NewCustomer>) {
  return db.update(customers).set(data).where(eq(customers.id, id)).returning();
}
export async function deleteCustomer(id: string) {
  return db.delete(customers).where(eq(customers.id, id)).returning();
}

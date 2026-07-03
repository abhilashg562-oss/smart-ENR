import { Router } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db, eq } from "@smart-rental/db";
import { users, customers, equipment, rentals, rentalItems, maintenanceLogs } from "@smart-rental/db/schema";
import {
  findUserByEmail, findUserById,
} from "@smart-rental/db/queries/users";
import {
  createCustomer as createCustomerRepo, listCustomers, getCustomer,
  updateCustomer, deleteCustomer as deleteCustomerRepo,
} from "@smart-rental/db/queries/customers";
import {
  createEquipment as createEquipmentRepo, listEquipment, getEquipment as getEquipmentRepo,
  updateEquipment as updateEquipmentRepo, deleteEquipment as deleteEquipmentRepo, findEquipmentBySerial,
} from "@smart-rental/db/queries/equipment";
import {
  createRental as createRentalRepo, getRental as getRentalRepo,
  listRentals, getRentalItems, updateRental as updateRentalRepo,
} from "@smart-rental/db/queries/rentals";
import {
  createMaintenanceLog as createMaintenanceRepo, getMaintenanceLog,
  listMaintenanceLogs, updateMaintenanceLog, completeMaintenance,
} from "@smart-rental/db/queries/maintenance";
import { checkAvailability } from "@smart-rental/db/queries/availability";
import { sql } from "drizzle-orm";
import type { NextFunction, Response } from "express";

export type AuthRequest = Request & { user: { id: string; email: string; name: string; role: string } };

function getUser(req: AuthRequest) { return (req as any).user; }
function auth(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return res.status(401).json({ message: "Unauthorized" });
  const token = header.split(" ")[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET as string) as { sub: string };
    (req as any).user = { id: payload.sub };
    next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
}

const router = Router();

// ==================== AUTH ====================

router.post("/auth/register", async (req, res) => {
  const body = z.object({ name: z.string().min(2), email: z.string().email(), password: z.string().min(6), role: z.enum(["admin","staff"]).optional() }).parse(req.body);
  const existing = await findUserByEmail(body.email);
  if (existing) return res.status(400).json({ message: "Email already registered" });
  const passwordHash = await bcrypt.hash(body.password, 10);
  const [user] = await db.insert(users).values({ email: body.email, name: body.name, passwordHash, role: body.role || "staff" }).returning();
  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET as string, { expiresIn: "7d" });
  res.status(201).json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
});

router.post("/auth/login", async (req, res) => {
  const body = z.object({ email: z.string().email(), password: z.string().min(1) }).parse(req.body);
  const user = await findUserByEmail(body.email);
  if (!user) return res.status(401).json({ message: "Invalid credentials" });
  const valid = await bcrypt.compare(body.password, user.passwordHash);
  if (!valid) return res.status(401).json({ message: "Invalid credentials" });
  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET as string, { expiresIn: "7d" });
  res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
});

router.get("/auth/me", auth, async (req: AuthRequest, res) => {
  const dbUser = await findUserById(getUser(req).id);
  if (!dbUser) return res.status(401).json({ message: "User not found" });
  res.json({ id: dbUser.id, email: dbUser.email, name: dbUser.name, role: dbUser.role, createdAt: dbUser.createdAt });
});

// ==================== CUSTOMERS ====================

router.get("/customers", auth, async (req: AuthRequest, res) => {
  const q = typeof req.query.q === "string" ? req.query.q : undefined;
  const page = req.query.page ? Number(req.query.page) : 1;
  const pageSize = req.query.pageSize ? Number(req.query.pageSize) : 25;
  const { items, total } = await listCustomers(q, page, pageSize);
  res.json({ data: items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) });
});

router.get("/customers/:id", auth, async (req: AuthRequest, res) => {
  const customer = await getCustomer(req.params.id);
  if (!customer) return res.status(404).json({ message: "Not found" });
  res.json(customer);
});

router.post("/customers", auth, async (req: AuthRequest, res) => {
  const body = z.object({ fullName: z.string().min(2), email: z.string().email(), phone: z.string().min(7), address: z.string().optional(), idNumber: z.string().min(3), notes: z.string().optional() }).parse(req.body);
  const [customer] = await createCustomerRepo(body);
  res.status(201).json(customer);
});

router.patch("/customers/:id", auth, async (req: AuthRequest, res) => {
  const body = z.object({ fullName: z.string().min(2).optional(), email: z.string().email().optional(), phone: z.string().min(7).optional(), address: z.string().optional(), idNumber: z.string().min(3).optional(), notes: z.string().optional() }).parse(req.body);
  const [customer] = await updateCustomer(req.params.id, body);
  if (!customer) return res.status(404).json({ message: "Not found" });
  res.json(customer);
});

router.delete("/customers/:id", auth, async (req: AuthRequest, res) => {
  const result = await deleteCustomerRepo(req.params.id);
  res.status(result.length ? 204 : 404).end();
});

router.get("/customers/:id/rentals", auth, async (req: AuthRequest, res) => {
  const customerRentals = await db.select().from(rentals)
    .where(eq(rentals.customerId, req.params.id))
    .orderBy(req.query.sort === "desc" ? rentals.startDate : rentals.createdAt);
  res.json(customerRentals);
});

// ==================== EQUIPMENT ====================

router.get("/equipment", auth, async (req: AuthRequest, res) => {
  const q = typeof req.query.q === "string" ? req.query.q : undefined;
  const page = req.query.page ? Number(req.query.page) : 1;
  const pageSize = req.query.pageSize ? Number(req.query.pageSize) : 50;
  const { items, total } = await listEquipment(q, page, pageSize);
  res.json({ data: items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) });
});

router.get("/equipment/:id", auth, async (req: AuthRequest, res) => {
  const item = await getEquipmentRepo(req.params.id);
  if (!item) return res.status(404).json({ message: "Not found" });
  res.json(item);
});

router.post("/equipment", auth, async (req: AuthRequest, res) => {
  const body = z.object({ name: z.string().min(2), category: z.string().min(2), serialNumber: z.string().min(2), dailyRate: z.coerce.number().positive(), status: z.enum(["AVAILABLE","BOOKED","RENTED","MAINTENANCE"]).optional(), description: z.string().optional() }).parse(req.body);
  const dup = await findEquipmentBySerial(body.serialNumber);
  if (dup) return res.status(409).json({ message: "Serial number already exists" });
  const [item] = await createEquipmentRepo(body);
  res.status(201).json(item);
});

router.patch("/equipment/:id", auth, async (req: AuthRequest, res) => {
  const body = z.object({ name: z.string().min(2).optional(), category: z.string().min(2).optional(), serialNumber: z.string().min(2).optional(), dailyRate: z.coerce.number().positive().optional(), status: z.enum(["AVAILABLE","BOOKED","RENTED","MAINTENANCE"]).optional(), description: z.string().optional() }).parse(req.body);
  const [item] = await updateEquipmentRepo(req.params.id, body);
  if (!item) return res.status(404).json({ message: "Not found" });
  res.json(item);
});

router.delete("/equipment/:id", auth, async (req: AuthRequest, res) => {
  const result = await deleteEquipmentRepo(req.params.id);
  res.status(result.length ? 204 : 404).end();
});

// ==================== RENTALS ====================

router.get("/rentals", auth, async (req: AuthRequest, res) => {
  const page = req.query.page ? Number(req.query.page) : 1;
  const pageSize = req.query.pageSize ? Number(req.query.pageSize) : 25;
  const { items, total } = await listRentals(page, pageSize);
  res.json({ data: items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) });
});

router.get("/rentals/:id", auth, async (req: AuthRequest, res) => {
  const rental = await getRentalRepo(req.params.id);
  if (!rental) return res.status(404).json({ message: "Not found" });
  const items = await getRentalItems(rental.id);
  res.json({ ...rental, items });
});

router.post("/rentals", auth, async (req: AuthRequest, res) => {
  try {
    const body = z.object({ customerId: z.string().uuid(), startDate: z.coerce.date(), endDate: z.coerce.date(), equipmentIds: z.array(z.string().uuid()).min(1), notes: z.string().optional() }).parse(req.body);
    const { available, blocked } = await checkAvailability(body.equipmentIds, body.startDate, body.endDate);
    if (!available) {
      return res.status(409).json({ message: "Some equipment is not available for the selected dates", blocked });
    }
    const msPerDay = 1000 * 60 * 60 * 24;
    const nights = Math.max(1, Math.round((body.endDate.getTime() - body.startDate.getTime()) / msPerDay) + 1);
    const itemsSnap = await db.select().from(equipment).where(eq(equipment.id, body.equipmentIds[0])).limit(1);
    const firstDailyRate = itemsSnap[0]?.dailyRate || "0";
    const totalCost = Number(firstDailyRate) * nights;
    const rental = await createRentalRepo(
      { customerId: body.customerId, userId: (req as any).user.id, startDate: body.startDate, endDate: body.endDate, totalCost: String(totalCost), notes: body.notes || "" },
      body.equipmentIds.map((eid) => ({ equipmentId: eid, dailyRateAtRental: firstDailyRate, lineTotal: firstDailyRate })),
    );
    res.status(201).json(rental);
  } catch (err) {
    console.error("/rentals create error", err);
    res.status(400).json({ message: (err as Error).message || "Failed to create rental" });
  }
});

router.post("/rentals/:id/return", auth, async (req: AuthRequest, res) => {
  try {
    const body = z.object({ damageDetected: z.boolean().default(false), damageNotes: z.string().optional() }).parse(req.body);
    const rental = await getRentalRepo(req.params.id);
    if (!rental) return res.status(404).json({ message: "Not found" });
    const returnedAt = new Date();
    const items = await getRentalItems(rental.id);
    await db.transaction(async (tx) => {
      await tx.update(rentals).set({ returnedAt, status: "RETURNED" }).where(eq(rentals.id, rental.id));
      for (const item of items) {
        if (body.damageDetected) {
          await tx.update(equipment).set({ status: "MAINTENANCE" }).where(eq(equipment.id, item.equipmentId));
          await tx.insert(maintenanceLogs).values({ equipmentId: item.equipmentId, issue: body.damageNotes || "Damage on return", repairStatus: "PENDING" });
        } else {
          await tx.update(equipment).set({ status: "AVAILABLE" }).where(eq(equipment.id, item.equipmentId));
        }
      }
    });
    res.json(await getRentalRepo(rental.id));
  } catch (err) {
    console.error("/rentals/:id/return error", err);
    res.status(500).json({ message: "Failed to process return" });
  }
});

// ==================== MAINTENANCE ====================

router.get("/maintenance", auth, async (req: AuthRequest, res) => {
  const page = req.query.page ? Number(req.query.page) : 1;
  const pageSize = req.query.pageSize ? Number(req.query.pageSize) : 50;
  const { items, total } = await listMaintenanceLogs(page, pageSize);
  res.json({ data: items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) });
});

router.post("/maintenance", auth, async (req: AuthRequest, res) => {
  const body = z.object({ equipmentId: z.string().uuid(), issue: z.string().min(3), repairDate: z.coerce.date().optional(), assignedTechnician: z.string().optional(), notes: z.string().optional() }).parse(req.body);
  await db.update(equipment).set({ status: "MAINTENANCE" }).where(eq(equipment.id, body.equipmentId));
  const [log] = await createMaintenanceRepo({ equipmentId: body.equipmentId, issue: body.issue, repairDate: body.repairDate, assignedTechnician: body.assignedTechnician, notes: body.notes });
  res.status(201).json(log);
});

router.patch("/maintenance/:id", auth, async (req: AuthRequest, res) => {
  const body = z.object({ repairStatus: z.enum(["PENDING","IN_PROGRESS","COMPLETED"]).optional(), repairDate: z.coerce.date().optional(), assignedTechnician: z.string().optional(), notes: z.string().optional() }).parse(req.body);
  const [log] = await updateMaintenanceLog(req.params.id, body);
  if (!log) return res.status(404).json({ message: "Not found" });
  res.json(log);
});

router.post("/maintenance/:id/complete", auth, async (req: AuthRequest, res) => {
  const log = await getMaintenanceLog(req.params.id);
  if (!log) return res.status(404).json({ message: "Not found" });
  const updated = await completeMaintenance(log.id, log.equipmentId);
  res.json(updated);
});

// ==================== DASHBOARD ====================

router.get("/dashboard/stats", auth, async (_req: AuthRequest, res) => {
  const [activeRentals, availableEquipment, monthlyRevenue] = await Promise.all([
    db.select({ count: sql`count(*)` }).from(rentals).where(eq(rentals.status, "ACTIVE")),
    db.select({ count: sql`count(*)` }).from(equipment).where(eq(equipment.status, "AVAILABLE")),
    db.select({ sum: sql`COALESCE(SUM(total_cost), 0)` }).from(rentals).where(eq(rentals.status, "RETURNED")),
  ]);
  res.json({
    activeRentals: Number(activeRentals[0]?.count || 0),
    availableEquipment: Number(availableEquipment[0]?.count || 0),
    monthlyRevenue: Number(monthlyRevenue[0]?.sum || 0),
    upcomingReturns: [],
    recentActivity: [],
    equipmentUtilization: [],
  });
});

// ==================== REPORTS ====================

router.get("/reports/overdue", auth, async () => {
  return [];
});

router.get("/reports/revenue", auth, async () => {
  return [];
});

router.get("/reports/top-customers", auth, async () => {
  return [];
});

router.get("/reports/equipment-utilization", auth, async () => {
  return [];
});

router.get("/reports/rental-history", auth, async () => {
  return [];
});

export default router;

import { relations, sql } from "drizzle-orm";
import { pgTable, text, uuid, timestamp, numeric, boolean, pgEnum, jsonb, integer, InferSelectModel, InferInsertModel } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";

export const userRoleEnum = pgEnum("user_role", ["admin", "staff"]);
export const equipmentStatusEnum = pgEnum("equipment_status", ["AVAILABLE", "BOOKED", "RENTED", "MAINTENANCE"]);
export const maintenanceStatusEnum = pgEnum("maintenance_status", ["PENDING", "IN_PROGRESS", "COMPLETED"]);

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: userRoleEnum("role").default("staff").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const customers = pgTable("customers", {
  id: uuid("id").defaultRandom().primaryKey(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  address: text("address"),
  idNumber: text("id_number").notNull().unique(),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const equipment = pgTable("equipment", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  serialNumber: text("serial_number").notNull().unique(),
  dailyRate: numeric("daily_rate", { precision: 10, scale: 2 }).notNull(),
  status: equipmentStatusEnum("status").default("AVAILABLE").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const rentals = pgTable("rentals", {
  id: uuid("id").defaultRandom().primaryKey(),
  customerId: uuid("customer_id").notNull().references(() => customers.id, { onDelete: "restrict" }),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "restrict" }),
  startDate: timestamp("start_date", { withTimezone: true }).notNull(),
  endDate: timestamp("end_date", { withTimezone: true }).notNull(),
  returnedAt: timestamp("returned_at", { withTimezone: true }),
  totalCost: numeric("total_cost", { precision: 12, scale: 2 }),
  status: text("status").notNull().default("ACTIVE"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const rentalItems = pgTable("rental_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  rentalId: uuid("rental_id").notNull().references(() => rentals.id, { onDelete: "cascade" }),
  equipmentId: uuid("equipment_id").notNull().references(() => equipment.id, { onDelete: "restrict" }),
  dailyRateAtRental: numeric("daily_rate_at_rental", { precision: 10, scale: 2 }).notNull(),
  lineTotal: numeric("line_total", { precision: 12, scale: 2 }).notNull(),
});

export const maintenanceLogs = pgTable("maintenance_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  equipmentId: uuid("equipment_id").notNull().references(() => equipment.id, { onDelete: "cascade" }),
  issue: text("issue").notNull(),
  repairStatus: maintenanceStatusEnum("repair_status").default("PENDING").notNull(),
  repairDate: timestamp("repair_date", { withTimezone: true }),
  assignedTechnician: text("assigned_technician"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({ rentalsCreated: many(rentals) }));
export const customersRelations = relations(customers, ({ many }) => ({ rentals: many(rentals) }));
export const equipmentRelations = relations(equipment, ({ many }) => ({ rentalItems: many(rentalItems), maintenanceLogs: many(maintenanceLogs) }));
export const rentalsRelations = relations(rentals, ({ one, many }) => ({
  customer: one(customers, { fields: [rentals.customerId], references: [customers.id] }),
  createdBy: one(users, { fields: [rentals.userId], references: [users.id] }),
  items: many(rentalItems),
}));
export const rentalItemsRelations = relations(rentalItems, ({ one }) => ({
  rental: one(rentals, { fields: [rentalItems.rentalId], references: [rentals.id] }),
  equipment: one(equipment, { fields: [rentalItems.equipmentId], references: [equipment.id] }),
}));
export const maintenanceLogsRelations = relations(maintenanceLogs, ({ one }) => ({
  equipment: one(equipment, { fields: [maintenanceLogs.equipmentId], references: [equipment.id] }),
}));

export const UserSelectSchema = createSelectSchema(users);
export const CustomerSelectSchema = createSelectSchema(customers);
export const EquipmentSelectSchema = createSelectSchema(equipment);
export const RentalSelectSchema = createSelectSchema(rentals);
export const RentalItemSelectSchema = createSelectSchema(rentalItems);
export const MaintenanceLogSelectSchema = createSelectSchema(maintenanceLogs);

export type User = InferSelectModel<typeof users>;
export type NewUser = InferInsertModel<typeof users>;
export type Customer = InferSelectModel<typeof customers>;
export type NewCustomer = InferInsertModel<typeof customers>;
export type Equipment = InferSelectModel<typeof equipment>;
export type NewEquipment = InferInsertModel<typeof equipment>;
export type Rental = InferSelectModel<typeof rentals>;
export type NewRental = InferInsertModel<typeof rentals>;
export type RentalItem = InferSelectModel<typeof rentalItems>;
export type NewRentalItem = InferInsertModel<typeof rentalItems>;
export type MaintenanceLog = InferSelectModel<typeof maintenanceLogs>;
export type NewMaintenanceLog = InferInsertModel<typeof maintenanceLogs>;

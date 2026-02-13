import { sql } from "drizzle-orm";
import {
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// =========================================================
// AUTH (required by Replit Auth integration)
// =========================================================

export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// =========================================================
// APP TABLES (StreetVend)
// =========================================================

export const vendors = pgTable("vendors", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ownerUserId: varchar("owner_user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  phone: text("phone"),
  category: text("category"),
  location: text("location"),
  description: text("description"),
  upiId: text("upi_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const items = pgTable("items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vendorId: varchar("vendor_id")
    .notNull()
    .references(() => vendors.id, { onDelete: "cascade" }),
  itemName: text("item_name").notNull(),
  price: numeric("price", { precision: 12, scale: 2 }).notNull(),
});

export const sales = pgTable("sales", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vendorId: varchar("vendor_id")
    .notNull()
    .references(() => vendors.id, { onDelete: "cascade" }),
  date: timestamp("date").notNull(),
  totalSales: numeric("total_sales", { precision: 12, scale: 2 }).notNull(),
  expenses: numeric("expenses", { precision: 12, scale: 2 }).notNull(),
  profit: numeric("profit", { precision: 12, scale: 2 }).notNull(),
});

// =========================================================
// ZOD INSERT SCHEMAS
// =========================================================

export const insertVendorSchema = createInsertSchema(vendors).omit({
  id: true,
  createdAt: true,
});

export const insertItemSchema = createInsertSchema(items).omit({
  id: true,
});

export const insertSaleSchema = createInsertSchema(sales).omit({
  id: true,
  profit: true,
});

// =========================================================
// EXPLICIT API CONTRACT TYPES
// =========================================================

// Base types
export type Vendor = typeof vendors.$inferSelect;
export type Item = typeof items.$inferSelect;
export type Sale = typeof sales.$inferSelect;

export type InsertVendor = z.infer<typeof insertVendorSchema>;
export type InsertItem = z.infer<typeof insertItemSchema>;
export type InsertSale = z.infer<typeof insertSaleSchema>;

// Requests
export type CreateVendorRequest = InsertVendor;
export type UpdateVendorRequest = Partial<Omit<InsertVendor, "ownerUserId">>;

export type AddItemRequest = InsertItem;
export type AddSaleRequest = InsertSale;

// Responses
export type VendorResponse = Vendor;
export type VendorsListResponse = Vendor[];
export type ItemResponse = Item;
export type ItemsListResponse = Item[];
export type SaleResponse = Sale;
export type SalesListResponse = Sale[];

// Derived/summary
export interface MonthlyProfitSummaryResponse {
  vendorId: string;
  year: number;
  month: number; // 1-12
  totalProfit: string; // numeric string
}

import { and, eq, ilike, sql } from "drizzle-orm";
import { db } from "./db";
import {
  items,
  sales,
  vendors,
  type Item,
  type Sale,
  type Vendor,
  type AddItemRequest,
  type AddSaleRequest,
  type UpdateVendorRequest,
} from "@shared/schema";

export interface IStorage {
  // Vendors
  listVendors(search?: string): Promise<Vendor[]>;
  getVendor(id: string): Promise<Vendor | undefined>;
  getVendorByOwnerUserId(ownerUserId: string): Promise<Vendor | undefined>;
  upsertVendorForOwner(
    ownerUserId: string,
    updates: UpdateVendorRequest,
  ): Promise<Vendor>;

  // Items
  addItemForOwner(ownerUserId: string, input: AddItemRequest): Promise<Item>;
  listItemsByVendor(vendorId: string): Promise<Item[]>;
  deleteItemForOwner(ownerUserId: string, itemId: string): Promise<void>;

  // Sales
  addSaleForOwner(ownerUserId: string, input: AddSaleRequest): Promise<Sale>;
  listSalesByVendor(vendorId: string): Promise<Sale[]>;

  // Summary
  getMonthlyProfitSummary(
    vendorId: string,
    year: number,
    month: number,
  ): Promise<{ vendorId: string; year: number; month: number; totalProfit: string }>;

  // Admin
  listAllVendors(): Promise<Vendor[]>;
}

export class DatabaseStorage implements IStorage {
  async listVendors(search?: string): Promise<Vendor[]> {
    if (search && search.trim()) {
      const q = `%${search.trim()}%`;
      return await db
        .select()
        .from(vendors)
        .where(
          sql`(${ilike(vendors.name, q)} OR ${ilike(vendors.category, q)} OR ${ilike(vendors.location, q)})`,
        )
        .orderBy(vendors.createdAt);
    }

    return await db.select().from(vendors).orderBy(vendors.createdAt);
  }

  async getVendor(id: string): Promise<Vendor | undefined> {
    const [row] = await db.select().from(vendors).where(eq(vendors.id, id));
    return row;
  }

  async getVendorByOwnerUserId(ownerUserId: string): Promise<Vendor | undefined> {
    const [row] = await db
      .select()
      .from(vendors)
      .where(eq(vendors.ownerUserId, ownerUserId));
    return row;
  }

  async upsertVendorForOwner(
    ownerUserId: string,
    updates: UpdateVendorRequest,
  ): Promise<Vendor> {
    const existing = await this.getVendorByOwnerUserId(ownerUserId);

    if (!existing) {
      const [created] = await db
        .insert(vendors)
        .values({
          ownerUserId,
          name: updates.name ?? "My StreetVend Shop",
          phone: updates.phone ?? null,
          category: updates.category ?? null,
          location: updates.location ?? null,
          description: updates.description ?? null,
          upiId: updates.upiId ?? null,
        })
        .returning();
      return created;
    }

    const [updated] = await db
      .update(vendors)
      .set({
        name: updates.name ?? existing.name,
        phone: updates.phone ?? existing.phone,
        category: updates.category ?? existing.category,
        location: updates.location ?? existing.location,
        description: updates.description ?? existing.description,
        upiId: updates.upiId ?? existing.upiId,
      })
      .where(eq(vendors.id, existing.id))
      .returning();
    return updated;
  }

  async addItemForOwner(ownerUserId: string, input: AddItemRequest): Promise<Item> {
    const vendor = await this.getVendorByOwnerUserId(ownerUserId);
    if (!vendor) {
      throw new Error("VENDOR_NOT_FOUND");
    }

    const [created] = await db
      .insert(items)
      .values({
        vendorId: vendor.id,
        itemName: input.itemName,
        price: String(input.price),
      })
      .returning();
    return created;
  }

  async listItemsByVendor(vendorId: string): Promise<Item[]> {
    return await db.select().from(items).where(eq(items.vendorId, vendorId));
  }

  async deleteItemForOwner(ownerUserId: string, itemId: string): Promise<void> {
    const vendor = await this.getVendorByOwnerUserId(ownerUserId);
    if (!vendor) {
      throw new Error("VENDOR_NOT_FOUND");
    }

    const [item] = await db.select().from(items).where(eq(items.id, itemId));
    if (!item) {
      throw new Error("ITEM_NOT_FOUND");
    }

    if (item.vendorId !== vendor.id) {
      throw new Error("FORBIDDEN");
    }

    await db.delete(items).where(eq(items.id, itemId));
  }

  async addSaleForOwner(ownerUserId: string, input: AddSaleRequest): Promise<Sale> {
    const vendor = await this.getVendorByOwnerUserId(ownerUserId);
    if (!vendor) {
      throw new Error("VENDOR_NOT_FOUND");
    }

    const totalSales = Number(input.totalSales);
    const expenses = Number(input.expenses);
    const profit = totalSales - expenses;

    const [created] = await db
      .insert(sales)
      .values({
        vendorId: vendor.id,
        date: input.date,
        totalSales: String(totalSales),
        expenses: String(expenses),
        profit: String(profit),
      })
      .returning();
    return created;
  }

  async listSalesByVendor(vendorId: string): Promise<Sale[]> {
    return await db
      .select()
      .from(sales)
      .where(eq(sales.vendorId, vendorId))
      .orderBy(sales.date);
  }

  async getMonthlyProfitSummary(
    vendorId: string,
    year: number,
    month: number,
  ): Promise<{ vendorId: string; year: number; month: number; totalProfit: string }> {
    // month: 1-12
    const monthStart = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0));
    const monthEnd = new Date(Date.UTC(year, month, 1, 0, 0, 0));

    const rows = await db
      .select({
        total: sql<string>`COALESCE(SUM(${sales.profit}), 0)`.as("total"),
      })
      .from(sales)
      .where(
        and(
          eq(sales.vendorId, vendorId),
          sql`${sales.date} >= ${monthStart} AND ${sales.date} < ${monthEnd}`,
        ),
      );

    const totalProfit = rows[0]?.total ?? "0";
    return { vendorId, year, month, totalProfit };
  }

  async listAllVendors(): Promise<Vendor[]> {
    return await db.select().from(vendors).orderBy(vendors.createdAt);
  }
}

export const storage = new DatabaseStorage();

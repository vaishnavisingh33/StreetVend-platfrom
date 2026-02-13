import type { Express } from "express";
import type { Server } from "http";
import { z } from "zod";
import { api } from "@shared/routes";
import { storage } from "./storage";
import {
  isAuthenticated,
  registerAuthRoutes,
  setupAuth,
} from "./replit_integrations/auth";

function getUserId(req: any): string {
  const userId = req?.user?.claims?.sub;
  if (!userId) {
    throw new Error("UNAUTHORIZED");
  }
  return String(userId);
}

export async function registerRoutes(
  httpServer: Server,
  app: Express,
): Promise<Server> {
  await setupAuth(app);
  registerAuthRoutes(app);

  // Public: list/search vendors
  app.get(api.vendors.list.path, async (req, res) => {
    const input = api.vendors.list.input?.safeParse(req.query);
    const search = input?.success ? input.data?.search : undefined;
    const vendors = await storage.listVendors(search);
    res.json(vendors);
  });

  // Public: vendor details
  app.get(api.vendors.get.path, async (req, res) => {
    const vendor = await storage.getVendor(req.params.id);
    if (!vendor) {
      return res.status(404).json({ message: "Vendor not found" });
    }
    res.json(vendor);
  });

  // Auth: current user's vendor
  app.get(api.vendors.myVendor.path, isAuthenticated, async (req, res) => {
    const ownerUserId = getUserId(req);
    const vendor = await storage.getVendorByOwnerUserId(ownerUserId);
    res.json(vendor ?? null);
  });

  // Auth: create/update my vendor profile
  app.put(api.vendors.upsertMine.path, isAuthenticated, async (req, res) => {
    try {
      const ownerUserId = getUserId(req);
      const input = api.vendors.upsertMine.input.parse(req.body);
      const vendor = await storage.upsertVendorForOwner(ownerUserId, input);
      res.status(200).json(vendor);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0]?.message ?? "Invalid input",
          field: err.errors[0]?.path?.join("."),
        });
      }
      return res.status(500).json({ message: "Failed to update vendor" });
    }
  });

  // Public: items by vendor
  app.get(api.items.listByVendor.path, async (req, res) => {
    const items = await storage.listItemsByVendor(req.params.vendorId);
    res.json(items);
  });

  // Auth: add item (for my vendor)
  app.post(api.items.add.path, isAuthenticated, async (req, res) => {
    try {
      const ownerUserId = getUserId(req);
      const input = api.items.add.input.parse(req.body);
      const item = await storage.addItemForOwner(ownerUserId, {
        vendorId: "ignored",
        itemName: input.itemName,
        price: input.price,
      });
      res.status(201).json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0]?.message ?? "Invalid input",
          field: err.errors[0]?.path?.join("."),
        });
      }
      if (err instanceof Error && err.message === "VENDOR_NOT_FOUND") {
        return res.status(404).json({ message: "Vendor profile not found" });
      }
      return res.status(500).json({ message: "Failed to add item" });
    }
  });

  // Auth: delete item (must belong to my vendor)
  app.delete(api.items.delete.path, isAuthenticated, async (req, res) => {
    try {
      const ownerUserId = getUserId(req);
      await storage.deleteItemForOwner(ownerUserId, req.params.id);
      res.status(204).send();
    } catch (err) {
      if (err instanceof Error && err.message === "ITEM_NOT_FOUND") {
        return res.status(404).json({ message: "Item not found" });
      }
      if (err instanceof Error && err.message === "FORBIDDEN") {
        return res.status(401).json({ message: "Unauthorized" });
      }
      if (err instanceof Error && err.message === "VENDOR_NOT_FOUND") {
        return res.status(404).json({ message: "Vendor profile not found" });
      }
      return res.status(500).json({ message: "Failed to delete item" });
    }
  });

  // Public: sales list by vendor
  app.get(api.sales.listByVendor.path, async (req, res) => {
    const sales = await storage.listSalesByVendor(req.params.vendorId);
    res.json(sales);
  });

  // Auth: add daily sale (profit auto computed)
  app.post(api.sales.add.path, isAuthenticated, async (req, res) => {
    try {
      const ownerUserId = getUserId(req);
      const input = api.sales.add.input.parse(req.body);
      const sale = await storage.addSaleForOwner(ownerUserId, {
        vendorId: "ignored",
        date: input.date,
        totalSales: input.totalSales,
        expenses: input.expenses,
      });
      res.status(201).json(sale);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0]?.message ?? "Invalid input",
          field: err.errors[0]?.path?.join("."),
        });
      }
      if (err instanceof Error && err.message === "VENDOR_NOT_FOUND") {
        return res.status(404).json({ message: "Vendor profile not found" });
      }
      return res.status(500).json({ message: "Failed to add sale" });
    }
  });

  // Public: monthly profit summary (defaults to current month)
  app.get(api.vendors.monthlyProfit.path, async (req, res) => {
    const vendor = await storage.getVendor(req.params.vendorId);
    if (!vendor) {
      return res.status(404).json({ message: "Vendor not found" });
    }

    const now = new Date();
    const qs = api.vendors.monthlyProfit.input?.safeParse(req.query);

    const year =
      qs?.success && qs.data?.year
        ? Number(qs.data.year)
        : now.getUTCFullYear();
    const month =
      qs?.success && qs.data?.month
        ? Number(qs.data.month)
        : now.getUTCMonth() + 1;

    const summary = await storage.getMonthlyProfitSummary(vendor.id, year, month);
    res.json(summary);
  });

  // Admin (simple): return all vendors for any authenticated user
  app.get(api.vendors.adminList.path, isAuthenticated, async (_req, res) => {
    const vendors = await storage.listAllVendors();
    res.json(vendors);
  });

  return httpServer;
}

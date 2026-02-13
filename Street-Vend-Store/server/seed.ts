import { storage } from "./storage";

export async function seedDatabase() {
  const existing = await storage.listVendors();
  if (existing.length > 0) return;

}


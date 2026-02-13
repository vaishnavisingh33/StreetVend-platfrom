import { z } from "zod";
import {
  insertItemSchema,
  insertSaleSchema,
  insertVendorSchema,
  items,
  sales,
  vendors,
} from "./schema";

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
} as const;

const VendorSchema = z.custom<typeof vendors.$inferSelect>();
const ItemSchema = z.custom<typeof items.$inferSelect>();
const SaleSchema = z.custom<typeof sales.$inferSelect>();

export const api = {
  auth: {
    currentUser: {
      method: "GET" as const,
      path: "/api/auth/user" as const,
      responses: {
        200: z.any(),
        401: errorSchemas.unauthorized,
      },
    },
  },
  vendors: {
    list: {
      method: "GET" as const,
      path: "/api/vendors" as const,
      input: z
        .object({
          search: z.string().optional(),
        })
        .optional(),
      responses: {
        200: z.array(VendorSchema),
      },
    },
    get: {
      method: "GET" as const,
      path: "/api/vendors/:id" as const,
      responses: {
        200: VendorSchema,
        404: errorSchemas.notFound,
      },
    },
    upsertMine: {
      method: "PUT" as const,
      path: "/api/vendor/update" as const,
      input: insertVendorSchema
        .omit({ ownerUserId: true })
        .partial()
        .extend({
          name: z.string().min(1).optional(),
        }),
      responses: {
        200: VendorSchema,
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    myVendor: {
      method: "GET" as const,
      path: "/api/vendor/me" as const,
      responses: {
        200: VendorSchema.nullable(),
        401: errorSchemas.unauthorized,
      },
    },
    monthlyProfit: {
      method: "GET" as const,
      path: "/api/vendor/:vendorId/monthly-profit" as const,
      input: z
        .object({
          year: z.string().optional(),
          month: z.string().optional(),
        })
        .optional(),
      responses: {
        200: z.object({
          vendorId: z.string(),
          year: z.number(),
          month: z.number(),
          totalProfit: z.string(),
        }),
        404: errorSchemas.notFound,
      },
    },
    adminList: {
      method: "GET" as const,
      path: "/api/admin/vendors" as const,
      responses: {
        200: z.array(VendorSchema),
        401: errorSchemas.unauthorized,
      },
    },
  },
  items: {
    add: {
      method: "POST" as const,
      path: "/api/items/add" as const,
      input: insertItemSchema.extend({
        price: z.coerce.number().positive(),
      }),
      responses: {
        201: ItemSchema,
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    listByVendor: {
      method: "GET" as const,
      path: "/api/items/:vendorId" as const,
      responses: {
        200: z.array(ItemSchema),
      },
    },
    delete: {
      method: "DELETE" as const,
      path: "/api/items/:id" as const,
      responses: {
        204: z.void(),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
  },
  sales: {
    add: {
      method: "POST" as const,
      path: "/api/sales/add" as const,
      input: insertSaleSchema.extend({
        totalSales: z.coerce.number().nonnegative(),
        expenses: z.coerce.number().nonnegative(),
        date: z.coerce.date(),
      }),
      responses: {
        201: SaleSchema,
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    listByVendor: {
      method: "GET" as const,
      path: "/api/sales/:vendorId" as const,
      responses: {
        200: z.array(SaleSchema),
      },
    },
  },
} as const;

export function buildUrl(
  path: string,
  params?: Record<string, string | number>,
): string {
  let url = path;
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      url = url.replace(`:${key}`, String(value));
    }
  }
  return url;
}

export type VendorsListResponse = z.infer<typeof api.vendors.list.responses[200]>;
export type VendorResponse = z.infer<typeof api.vendors.get.responses[200]>;
export type VendorUpsertInput = z.infer<typeof api.vendors.upsertMine.input>;

export type ItemsListResponse = z.infer<
  typeof api.items.listByVendor.responses[200]
>;
export type ItemResponse = z.infer<typeof api.items.add.responses[201]>;
export type ItemAddInput = z.infer<typeof api.items.add.input>;

export type SalesListResponse = z.infer<
  typeof api.sales.listByVendor.responses[200]
>;
export type SaleResponse = z.infer<typeof api.sales.add.responses[201]>;
export type SaleAddInput = z.infer<typeof api.sales.add.input>;

export type MonthlyProfitSummaryResponse = z.infer<
  typeof api.vendors.monthlyProfit.responses[200]
>;

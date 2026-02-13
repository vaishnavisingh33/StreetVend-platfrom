import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type VendorUpsertInput } from "@shared/routes";
import { parseWithLogging } from "@/hooks/use-zod";

export function useVendors(search?: string) {
  return useQuery({
    queryKey: [api.vendors.list.path, { search: search ?? "" }],
    queryFn: async () => {
      const url =
        search && search.trim().length > 0
          ? `${api.vendors.list.path}?${new URLSearchParams({ search }).toString()}`
          : api.vendors.list.path;

      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error(`Failed to fetch vendors (${res.status})`);
      return parseWithLogging(
        api.vendors.list.responses[200],
        await res.json(),
        "vendors.list",
      );
    },
  });
}

export function useVendor(id: string) {
  return useQuery({
    queryKey: [api.vendors.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.vendors.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`Failed to fetch vendor (${res.status})`);
      return parseWithLogging(
        api.vendors.get.responses[200],
        await res.json(),
        "vendors.get",
      );
    },
  });
}

export function useMyVendor() {
  return useQuery({
    queryKey: [api.vendors.myVendor.path],
    queryFn: async () => {
      const res = await fetch(api.vendors.myVendor.path, {
        credentials: "include",
      });

      if (res.status === 401) return null;
      if (!res.ok) throw new Error(`Failed to fetch my vendor (${res.status})`);

      return parseWithLogging(
        api.vendors.myVendor.responses[200],
        await res.json(),
        "vendors.myVendor",
      );
    },
    retry: false,
  });
}

export function useUpsertMyVendor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: VendorUpsertInput) => {
      const validated = api.vendors.upsertMine.input.parse(input);
      const res = await fetch(api.vendors.upsertMine.path, {
        method: api.vendors.upsertMine.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const err = parseWithLogging(
            api.vendors.upsertMine.responses[400],
            await res.json(),
            "vendors.upsertMine.400",
          );
          throw new Error(err.message);
        }
        if (res.status === 401) {
          const err = parseWithLogging(
            api.vendors.upsertMine.responses[401],
            await res.json(),
            "vendors.upsertMine.401",
          );
          throw new Error(`401: ${err.message}`);
        }
        throw new Error(`Failed to update vendor (${res.status})`);
      }

      const data = await res.json();
      return parseWithLogging(
        api.vendors.upsertMine.responses[200],
        data,
        "vendors.upsertMine",
      );
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [api.vendors.myVendor.path] });
      await queryClient.invalidateQueries({ queryKey: [api.vendors.list.path] });
    },
  });
}

export function useMonthlyProfitSummary(vendorId?: string, year?: string, month?: string) {
  return useQuery({
    enabled: !!vendorId,
    queryKey: [api.vendors.monthlyProfit.path, { vendorId: vendorId ?? "", year: year ?? "", month: month ?? "" }],
    queryFn: async () => {
      const base = buildUrl(api.vendors.monthlyProfit.path, { vendorId: vendorId! });
      const qs = new URLSearchParams();
      if (year && year.trim()) qs.set("year", year.trim());
      if (month && month.trim()) qs.set("month", month.trim());
      const url = qs.toString().length ? `${base}?${qs.toString()}` : base;

      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`Failed to fetch monthly profit (${res.status})`);
      return parseWithLogging(
        api.vendors.monthlyProfit.responses[200],
        await res.json(),
        "vendors.monthlyProfit",
      );
    },
  });
}

export function useAdminVendors() {
  return useQuery({
    queryKey: [api.vendors.adminList.path],
    queryFn: async () => {
      const res = await fetch(api.vendors.adminList.path, { credentials: "include" });
      if (!res.ok) {
        if (res.status === 401) {
          const err = parseWithLogging(
            api.vendors.adminList.responses[401],
            await res.json().catch(() => ({ message: "Unauthorized" })),
            "vendors.adminList.401",
          );
          throw new Error(`401: ${err.message}`);
        }
        throw new Error(`Failed to fetch admin vendors (${res.status})`);
      }
      return parseWithLogging(
        api.vendors.adminList.responses[200],
        await res.json(),
        "vendors.adminList",
      );
    },
    retry: false,
  });
}

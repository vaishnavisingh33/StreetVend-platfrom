import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type SaleAddInput } from "@shared/routes";
import { parseWithLogging } from "@/hooks/use-zod";

export function useSalesByVendor(vendorId?: string) {
  return useQuery({
    enabled: !!vendorId,
    queryKey: [api.sales.listByVendor.path, vendorId ?? ""],
    queryFn: async () => {
      const url = buildUrl(api.sales.listByVendor.path, { vendorId: vendorId! });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error(`Failed to fetch sales (${res.status})`);
      return parseWithLogging(
        api.sales.listByVendor.responses[200],
        await res.json(),
        "sales.listByVendor",
      );
    },
  });
}

export function useAddSale() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: SaleAddInput) => {
      const validated = api.sales.add.input.parse(input);
      const res = await fetch(api.sales.add.path, {
        method: api.sales.add.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const err = parseWithLogging(
            api.sales.add.responses[400],
            await res.json(),
            "sales.add.400",
          );
          throw new Error(err.message);
        }
        if (res.status === 401) {
          const err = parseWithLogging(
            api.sales.add.responses[401],
            await res.json(),
            "sales.add.401",
          );
          throw new Error(`401: ${err.message}`);
        }
        throw new Error(`Failed to add sale (${res.status})`);
      }

      return parseWithLogging(
        api.sales.add.responses[201],
        await res.json(),
        "sales.add",
      );
    },
    onSuccess: async (created) => {
      await queryClient.invalidateQueries({
        queryKey: [api.sales.listByVendor.path, created.vendorId],
      });
      await queryClient.invalidateQueries({
        queryKey: [api.vendors.monthlyProfit.path],
      });
    },
  });
}

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type ItemAddInput } from "@shared/routes";
import { parseWithLogging } from "@/hooks/use-zod";

export function useItemsByVendor(vendorId?: string) {
  return useQuery({
    enabled: !!vendorId,
    queryKey: [api.items.listByVendor.path, vendorId ?? ""],
    queryFn: async () => {
      const url = buildUrl(api.items.listByVendor.path, { vendorId: vendorId! });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error(`Failed to fetch items (${res.status})`);
      return parseWithLogging(
        api.items.listByVendor.responses[200],
        await res.json(),
        "items.listByVendor",
      );
    },
  });
}

export function useAddItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: ItemAddInput) => {
      const validated = api.items.add.input.parse(input);
      const res = await fetch(api.items.add.path, {
        method: api.items.add.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const err = parseWithLogging(
            api.items.add.responses[400],
            await res.json(),
            "items.add.400",
          );
          throw new Error(err.message);
        }
        if (res.status === 401) {
          const err = parseWithLogging(
            api.items.add.responses[401],
            await res.json(),
            "items.add.401",
          );
          throw new Error(`401: ${err.message}`);
        }
        throw new Error(`Failed to add item (${res.status})`);
      }

      return parseWithLogging(
        api.items.add.responses[201],
        await res.json(),
        "items.add",
      );
    },
    onSuccess: async (created) => {
      await queryClient.invalidateQueries({
        queryKey: [api.items.listByVendor.path, created.vendorId],
      });
    },
  });
}

export function useDeleteItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, vendorId }: { id: string; vendorId: string }) => {
      const url = buildUrl(api.items.delete.path, { id });
      const res = await fetch(url, {
        method: api.items.delete.method,
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 401) {
          const err = parseWithLogging(
            api.items.delete.responses[401],
            await res.json(),
            "items.delete.401",
          );
          throw new Error(`401: ${err.message}`);
        }
        if (res.status === 404) {
          const err = parseWithLogging(
            api.items.delete.responses[404],
            await res.json(),
            "items.delete.404",
          );
          throw new Error(err.message);
        }
        throw new Error(`Failed to delete item (${res.status})`);
      }
      return { vendorId };
    },
    onSuccess: async ({ vendorId }) => {
      await queryClient.invalidateQueries({
        queryKey: [api.items.listByVendor.path, vendorId],
      });
    },
  });
}

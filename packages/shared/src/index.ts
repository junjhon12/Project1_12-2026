import { z } from "zod";

export const HealthResponseSchema = z.object({
  status: z.literal("ok"),
  timestamp: z.string(),
});

export type HealthResponse = z.infer<typeof HealthResponseSchema>;

export * from "./schemas/novel";
export * from "./schemas/auth";
export * from "./schemas/tracker";
export * from "./schemas/review";
export * from "./schemas/list";
export * from "./schemas/profile";
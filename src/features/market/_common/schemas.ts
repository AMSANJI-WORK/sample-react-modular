import { z } from "zod";
export const candle = z
  .object({
    time: z.number().int(),
    open: z.number().positive(),
    close: z.number().positive(),
    high: z.number().positive(),
    low: z.number().positive(),
    volume: z.number().nonnegative(),
  })
  .refine(
    (c) =>
      c.high >= Math.max(c.open, c.close) && c.low <= Math.min(c.open, c.close),
  );
export type Candle = z.infer<typeof candle>;
export const tick = z.object({
  seq: z.number().int().positive(),
  time: z.number().int(),
  price: z.number().positive(),
  size: z.number().positive(),
});
export type Tick = z.infer<typeof tick>;
export const intervals = [1, 5, 15, 60] as const;
export const historySchema = z.array(candle).length(10000);

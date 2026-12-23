import { z } from 'zod';

export const QueryRestaurantSchema = z.object({
  page: z.coerce.number()
    .int('page ต้องเป็นจำนวนเต็ม')
    .min(1, 'page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป')
    .default(1),
  limit: z.coerce.number()
    .int('limit ต้องเป็นจำนวนเต็ม')
    .min(1, 'limit ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป')
    .max(100, 'limit ต้องไม่เกิน 100 รายการต่อหน้า')
    .default(20),
  province: z.string().trim().min(1, 'province ต้องไม่เป็นข้อความว่าง').optional(),
  foodType: z.string().trim().min(1, 'foodType ต้องไม่เป็นข้อความว่าง').optional(),
  q: z.string().trim().min(2, 'q ต้องมีอย่างน้อย 2 ตัวอักษร').optional(),
  michelinOnly: z.enum(['true', 'false'], { error: 'michelinOnly ต้องเป็น true หรือ false' })
    .default('false')
    .transform((v) => v === 'true'),
});

// ข้อ 6.2: รับเฉพาะ page, limit และ foodType
export const RegionQuerySchema = QueryRestaurantSchema.pick({
  page: true,
  limit: true,
  foodType: true,
});

export const RestaurantIdParamSchema = z.object({
  id: z.string()
    .regex(/^-?\d+$/, 'id ต้องเป็นจำนวนเต็ม')
    .transform(Number)
    .pipe(
      z.number().int()
        .min(-2147483648, 'id อยู่นอกช่วงของชนิด INT')
        .max(2147483647, 'id อยู่นอกช่วงของชนิด INT'),
    ),
});

export type QueryRestaurantDto = z.infer<typeof QueryRestaurantSchema>;
export type RegionQueryDto = z.infer<typeof RegionQuerySchema>;
export type RestaurantIdParamDto = z.infer<typeof RestaurantIdParamSchema>;

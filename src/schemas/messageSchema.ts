import { z } from "zod";

export const messageSchema = z.object({
  content: z
    .string()
    .trim()
    .min(10, { message: "Content must be altest of 10 charcters" })
    .max(300, { message: "Content must be no longer than 300 charcters" }),
});

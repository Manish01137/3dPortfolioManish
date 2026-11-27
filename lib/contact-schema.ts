import { z } from "zod";

export { budgets } from "./budgets";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().email("Please enter a valid email").max(200),
  company: z.string().trim().max(120).optional(),
  budget: z.string().max(40).optional(),
  services: z.array(z.string().max(80)).max(10),
  message: z.string().trim().min(10, "A couple of sentences helps (10+ characters)").max(5000),
  website: z.string().max(200).optional(), // honeypot: real people never fill it
  startedAt: z.number().optional(), // when the form was rendered (time trap)
});

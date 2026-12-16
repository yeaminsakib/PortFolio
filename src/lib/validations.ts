import { z } from "zod";

const name = z.string().trim().min(2, "Please enter your name").max(100);
const email = z.string().trim().toLowerCase().email("Please enter a valid email").max(200);
const message = z.string().trim().min(20, "Please write at least 20 characters").max(5000);

export const projectTypes = [
  "WordPress Security Hardening",
  "Vulnerability Assessment",
  "WordPress Website",
  "Full-Stack Web App",
  "Python Automation",
  "Other",
] as const;

export const budgetRanges = ["< $250", "$250 – $750", "$750 – $2,000", "$2,000+", "Not sure yet"] as const;
export const timelines = ["ASAP", "1–2 weeks", "1 month", "Flexible"] as const;

export const freelanceInquirySchema = z.object({
  inquiryType: z.literal("FREELANCE"),
  name,
  email,
  // Allowed values are managed in Settings → Contact page and checked by the API route.
  projectType: z.string().trim().min(1, "Choose a project type").max(120),
  budget: z.string().trim().min(1, "Choose a budget range").max(120),
  timeline: z.string().trim().min(1, "Choose a timeline").max(120),
  message,
});

export const academicInquirySchema = z.object({
  inquiryType: z.literal("ACADEMIC"),
  name,
  email,
  organization: z.string().trim().min(2, "Please enter your institution or organization").max(200),
  subject: z.string().trim().min(3, "Please add a subject").max(200),
  message,
});

export const generalInquirySchema = z.object({
  inquiryType: z.literal("GENERAL"),
  name,
  email,
  subject: z.string().trim().max(200).optional(),
  message,
});

export const contactSchema = z.discriminatedUnion("inquiryType", [
  freelanceInquirySchema,
  academicInquirySchema,
  generalInquirySchema,
]);

export type ContactInput = z.infer<typeof contactSchema>;

/** Name of the hidden honeypot input. Real users never fill it in. */
export const HONEYPOT_FIELD = "company_website";

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(1, "Enter your password").max(200),
});

export const messageStatusSchema = z.enum(["UNREAD", "READ", "REPLIED"]);

export type ActionState = {
  ok?: boolean;
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

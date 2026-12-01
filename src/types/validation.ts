import { z } from 'zod';

// User validation schema
export const UserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string().min(1),
  role: z.enum(['ADMIN', 'CUSTOMER', 'BUSINESS_OWNER', 'BUSINESS', 'BUSINESS_MANAGER', 'BUSINESS_STAFF']),
  avatar: z.string().url().optional(),
  phone: z.string().optional().refine((s) => !s || /^[\d+\s-]+$/.test(s), {
    message: 'Phone number must contain only digits, spaces, or plus signs',
  }),
  city: z.string().optional(),
});

// Category validation schema
export const CategorySchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  nameBg: z.string().optional(),
  nameEn: z.string().optional(),
  slug: z.string().min(1),
  icon: z.string().min(1),
  image: z.string().url(),
  description: z.string().min(1),
  descriptionBg: z.string().optional(),
  descriptionEn: z.string().optional(),
  itemCount: z.number().int().default(0),
});

// Business validation schema (partial - key fields)
export const BusinessSchema = z.object({
  id: z.string(),
  organizationId: z.string(),
  name: z.string().min(1),
  slug: z.string().min(1),
  tagline: z.string().optional(),
  description: z.string().optional(),
  categoryId: z.string(),
  categoryName: z.string().min(1),
  city: z.string().min(1),
  serviceRadiusKm: z.number().int().default(50),
  coverImage: z.string().url(),
  logoImage: z.string().url(),
  rating: z.number().min(0).max(5).default(0),
  reviewCount: z.number().int().default(0),
  startingPrice: z.number().int().default(0),
  verified: z.boolean().default(false),
  responseTimeMin: z.number().int().default(20),
  languages: z.array(z.string()).default([]),
});

// Insert user schema (for registration)
export const InsertUserSchema = UserSchema.omit({ id: true });

// Type-safe user check
export function isValidUser(user: unknown): user is z.infer<typeof UserSchema> {
  try {
    UserSchema.parse(user);
    return true;
  } catch {
    return false;
  }
}

// Type-safe category check
export function isValidCategory(cat: unknown): cat is z.infer<typeof CategorySchema> {
  try {
    CategorySchema.parse(cat);
    return true;
  } catch {
    return false;
  }
}

// Type-safe business check
export function isValidBusiness(biz: unknown): biz is z.infer<typeof BusinessSchema> {
  try {
    BusinessSchema.parse(biz);
    return true;
  } catch {
    return false;
  }
}
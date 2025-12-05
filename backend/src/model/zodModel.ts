import { types } from "util";
import z from "zod";

export const UserSchema = z.object({
  fullName: z.string(),
  email: z.email(),
  password: z.string(),
  phoneNumber: z.string(),
});

export const UserSignup = UserSchema;
export const UserSignin = UserSchema.pick({
  email: true,
  password: true,
});

export type userType = z.infer<typeof UserSchema>;
export type userTypeSingin = z.infer<typeof UserSignin>;

export const UpdateUser = UserSchema.partial();

export const InvoiceSchema = z.object({
  companyName: z.string().optional(),
  companyAddress: z.string().optional(),
  clientName: z.string().optional(),
  clientAddress: z.string().optional(),
  currency: z.string().optional(),
  colorHex: z.string().optional(),
  invoiceNumber: z.string().optional(),
  invoiceSerialNumber: z.string().optional(),
  invoiceDate: z.coerce.date().optional(),
  dueDate: z.coerce.date().optional(),
  paymentTerms: z.string().optional(),
  notes: z.string().optional(),
  terms: z.string().optional(),
  items: z
    .array(
      z.object({
        itemName: z.string().optional(),
        itemDescription: z.string().optional(),
        quantity: z.number().optional(),
        price: z.number().optional(),
        total: z.number().optional(),
      })
    )
    .optional(),
  fields: z
    .array(
      z.object({
        section: z.string().optional(),
        label: z.string().optional(),
        value: z.string().optional(),
      })
    )
    .optional(),
  billFields: z
    .array(
      z.object({
        types: z.string().optional(),
        label: z.string().optional(),
        value: z.string().optional(),
      })
    )
    .optional(),
  invocieTotal: z.number().optional(),
  status: z.enum(["Pending", "Paid", "Overdue"]).optional(),
  createdAt: z.coerce.date().optional(),
  paidAt: z.coerce.date().optional(),
});

export type InoviceType = z.infer<typeof InvoiceSchema>;

export const upadateInvoice = InvoiceSchema.partial();

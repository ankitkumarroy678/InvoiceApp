import mongoose from "mongoose";
import { types } from "util";
import { string } from "zod";

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },
    phoneNumber: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

const invoiceSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
  },
  companyName: {
    type: String,
    required: false,
  },
  companyAddress: {
    type: String,
    required: false,
  },
  clientName: {
    type: String,
    required: false,
  },
  clientAddress: {
    type: String,
    required: false,
  },
  currency: {
    type: String,
    required: false,
  },
  colorHex: {
    type: String,
    required: false,
  },
  invoiceNumber: {
    type: String,
    required: false,
  },
  invoiceSerialNumber: {
    type: String,
    required: false,
  },
  invoiceDate: {
    type: Date,
    required: false,
  },
  dueDate: {
    type: Date,
    required: false,
  },
  paymentTerms: {
    type: String,
    required: false,
  },
  notes: {
    type: String,
    required: false,
  },
  terms: {
    type: String,
    required: false,
  },
  items: {
    type: [
      {
        itemName: { type: String, required: false },
        itemDescription: { type: String, required: false },
        quantity: { type: Number, required: false },
        price: { type: Number, required: false },
        total: { type: Number, required: false },
      },
    ],
    required: false,
  },
  fields: [
    {
      label: { type: String, required: false },
      value: { type: String, required: false },
      section: { type: String, required: false },
    },
    { required: false },
  ],
  billFields: [
    {
      label: { type: String, required: false },
      value: { type: String, required: false },
      types: { type: String, required: false },
    },
    { required: false },
  ],
  invocieTotal: {
    type: Number,
    required: false,
  },
  status: {
    type: String,
    enum: ["Pending", "Paid", "Overdue"],
    default: "Pending",
    required: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    required: false,
  },
  paidAt: {
    type: Date,
    default: null,
    required: false,
  },
});

export const User = mongoose.model("User", userSchema);
export const Invoice = mongoose.model("Invoice", invoiceSchema);

import { Request, Response } from "express";
import { InoviceType, InvoiceSchema, upadateInvoice } from "../model/zodModel";
import { Invoice } from "../model/invoiceModel";

export const create = async (req: Request, res: Response): Promise<void> => {
  try {
    const body: InoviceType = req.body;
    const parsed = InvoiceSchema.safeParse(body);
    if (!parsed.success) {
      console.log(parsed.error.format());
      res.status(401).json({ msg: "Invalid Input!" });
      return;
    }

    const invoice = await Invoice.create({
      userId: req.userID,
      ...parsed.data,
      paidAt: parsed.data.paidAt,
    });
    res.status(200).json(invoice);
  } catch (error) {
    console.log(error);
    res.status(500).json({ msg: "Server Issue!" });
  }
};

export const deleteInvoice = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.userID;

    // Read from query params
    const type = req.query.type as
      | "items"
      | "fields"
      | "billFields"
      | undefined;
    const index = Number(req.query.index);

    // Validation: missing args
    if (!type || isNaN(index)) {
      res
        .status(400)
        .json({ msg: "Invalid input: type and index are required" });
      return;
    }

    // Validation: invalid type
    const allowedTypes = ["items", "fields", "billFields"] as const;
    if (!allowedTypes.includes(type)) {
      res
        .status(400)
        .json({ msg: "Invalid type: must be items, fields, or billFields" });
      return;
    }

    // Get invoice (ownership enforced)
    const existingData = await Invoice.findOne({ _id: id, userId });
    if (!existingData) {
      res.status(404).json({ msg: "Invoice not found or unauthorized" });
      return;
    }

    // Narrow type for safe TS indexing
    type InvoiceArrayKey = "items" | "fields" | "billFields";
    const key = type as InvoiceArrayKey;

    // Extract array safely
    const arrayToModify = existingData[key] as unknown[];

    if (!Array.isArray(arrayToModify)) {
      res.status(400).json({ msg: `${key} is not an array` });
      return;
    }

    // Validate index
    if (index < 0 || index >= arrayToModify.length) {
      res.status(400).json({
        msg: `Invalid index. ${key} array has ${arrayToModify.length} items`,
      });
      return;
    }

    // Remove item
    arrayToModify.splice(index, 1);

    // Update in DB
    const updated = await Invoice.findOneAndUpdate(
      { _id: id, userId },
      { $set: { [key]: arrayToModify } },
      { new: true }
    );

    res.status(200).json({
      msg: `${key} item deleted successfully`,
      invoice: updated,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server Error!" });
  }
};

export const update = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const body: InoviceType = req.body;
    const parsed = upadateInvoice.safeParse(body);

    const existingData = await Invoice.findById(id);

    if (!existingData) return res.status(401).json({ msg: "Not Found!" });

    if (!parsed.success) return res.status(401).json({ msg: "Invalid Input " });

    const mergeData: Record<string, unknown> = {
      ...existingData.toObject(),
      ...parsed.data,
    };

    if (parsed.data.fields) {
      const existingFields =
        (
          existingData.fields as
            | Array<{
                section?: string | null;
                label?: string | null;
                value?: string | null;
              }>
            | undefined
        )?.map((field) => ({
          section: field?.section ?? undefined,
          label: field?.label ?? undefined,
          value: field?.value ?? undefined,
        })) ?? [];

      const incomingSections = new Set(
        parsed.data.fields
          .map((field) => field.section)
          .filter((section): section is string => Boolean(section))
      );

      const preservedFields = existingFields.filter(
        (field) => field.section && !incomingSections.has(field.section)
      );

      mergeData.fields = [...preservedFields, ...parsed.data.fields];
    }
    // 🔥 FIX: Only update if invoice belongs to current user
    const updated = await Invoice.findOneAndUpdate(
      { _id: id, userId: req.userID }, // Check ownership
      mergeData,
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ msg: "Invoice not found or unauthorized" });
    }

    res.status(200).json(updated);
  } catch (error) {
    console.log(error);
    res.status(500).json({ msg: "Server Error!" });
  }
};

export const getInvoice = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = req.userID;
    const { id } = req.params;

    // 🔥 FIX: Only return invoice if it belongs to current user
    const userInvoice = await Invoice.findOne({
      _id: id,
      userId: userId,
    });

    if (!userInvoice) {
      res.status(404).json({ msg: "Invoice not found or unauthorized" });
      return;
    }

    res.status(200).json({ userInvoice: userInvoice });
  } catch (error) {
    console.log(error);
    res.status(500).json({ msg: "Server Error!" });
  }
};

export const deleteFullInvoice = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.userID;

    const deletedInvoice = await Invoice.findOneAndDelete({
      _id: id,
      userId,
    });

    if (!deletedInvoice) {
      res.status(404).json({ msg: "Invoice not found or unauthorized" });
      return;
    }

    res.status(200).json({ msg: "Invoice deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server Error!" });
  }
};

export const Invoices = async (req: Request, res: Response) => {
  try {
    const userId = req.userID;
    const invoices = await Invoice.find({ userId });
    res.status(200).json(invoices);
  } catch (erro) {
    console.log(erro);
  }
};

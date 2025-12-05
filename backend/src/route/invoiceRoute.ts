import express from "express";
import { checkToken } from "../middleware/middleware";
import {
  create,
  getInvoice,
  update,
  deleteInvoice,
  deleteFullInvoice,
  Invoices,
} from "../controllers/invoiceControllers";

const router = express.Router();

router.get("/getinvoice/:id", checkToken, getInvoice);
router.get("/invoices", checkToken, Invoices);
router.post("/create", checkToken, create);
router.patch("/update/:id", checkToken, update);
router.delete("/full/:id", checkToken, deleteFullInvoice);
router.delete("/delete/:id", checkToken, deleteInvoice);

export default router;

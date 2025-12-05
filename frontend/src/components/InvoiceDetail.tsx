import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Accordion from "./Accordion";

import InvoiceType from "./InvoiceType";
import { ColorPicker, DatePicker } from "antd";
import type { ColorPickerProps, GetProp } from "antd";

import { CalendarDays, CircleAlert } from "lucide-react";
import { BillField, TitleInputBox } from "./InputsFields";
import dayjs from "dayjs";
import Currency from "./Currency";
import { useDebounce } from "./Debounce";
import axios from "axios";

type Color = Extract<
  GetProp<ColorPickerProps, "value">,
  string | { cleared: any }
>;
type Format = GetProp<ColorPickerProps, "format">;

interface Props {
  isOpen: boolean;
  onToggle: () => void;
  invoiceId: string | null;
}
interface BillField {
  label: string;
  types: string;
  value: string;
}
type TypeItem = {
  value: string;
  icon: React.ComponentType<any> | null; // or LucideIcon | null
};

const InvoiceDetail = ({ isOpen, onToggle, invoiceId }: Props) => {
  const types = [
    { value: "Dark", icon: null },
    { value: "Light", icon: null },
  ];
  const [colorHex, setColorHex] = useState<Color>("#1677ff");
  const [formatHex, setFormatHex] = useState<Format | undefined>("hex");
  const [invoiceDate, setInvoiceDate] = useState<dayjs.Dayjs | null>(dayjs());
  const [dueDate, setDueDate] = useState<dayjs.Dayjs | null>(null);

  const [billFields, setBillFields] = useState<BillField[]>([]);
  const [invoiceNumber, setInvoiceNumber] = useState("Invoice INV-");
  const [invoiceSerialNumber, setInvoiceSerialNumber] = useState("0001");
  const [currency, setCurrency] = useState("USD");
  const [mode, setMode] = useState<TypeItem>(types[0]);
  const [paymentTerms, setPaymentTerms] = useState("");
  const [newInvoiceId, setNewInvoiceId] = useState<string | null>(null);

  const isDeletingRef = useRef(false);
  console.log(invoiceDate);
  console.log(dueDate);
  // ====================== FORM DATA ======================
  const formData = useMemo(
    () => ({
      currency,
      colorHex,
      invoiceNumber,
      invoiceSerialNumber,
      invoiceDate: invoiceDate ? invoiceDate.format("DD/MM/YYYY") : null,
      ...(dueDate && { dueDate: dueDate.format("DD/MM/YYYY") }),
      paymentTerms,
      billFields,
    }),
    [
      currency,
      colorHex,
      invoiceNumber,
      invoiceSerialNumber,
      invoiceDate,
      dueDate,
      paymentTerms,
      billFields,
    ]
  );

  const debounceData = useDebounce(formData);

  const hexString = useMemo<string>(
    () => (typeof colorHex === "string" ? colorHex : colorHex?.toHexString()),
    [colorHex]
  );

  const handleInvoiceDateChange = (date: dayjs.Dayjs | null) => {
    setInvoiceDate(date);
  };

  const handleDueDateChange = (date: dayjs.Dayjs | null) => {
    setDueDate(date);
  };

  // ============================================================
  //                  DELETE BILL FIELD (billFields)
  // ============================================================
  const handleDeleteBillField = useCallback(
    async (localIndex: number) => {
      if (!invoiceId) return;
      if (isDeletingRef.current) return;

      isDeletingRef.current = true;

      const fieldToDelete = billFields[localIndex];

      try {
        // Fetch invoice to find correct DB index
        const response = await axios.get(
          `http://localhost:5000/api/invoice/getinvoice/${invoiceId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        const allBillFields = response.data.userInvoice?.billFields || [];

        // Find DB index
        const dbIndex = allBillFields.findIndex(
          (field: BillField) =>
            field.label === fieldToDelete.label &&
            field.value === fieldToDelete.value &&
            field.types === fieldToDelete.types
        );

        if (dbIndex === -1) {
          console.warn("Bill field not found in DB.");
          setBillFields(billFields.filter((_, i) => i !== localIndex));
          return;
        }

        const deleteUrl = `http://localhost:5000/api/invoice/delete/${invoiceId}?type=billFields&index=${dbIndex}`;

        await axios.delete(deleteUrl, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        // Fetch updated invoice
        const updated = await axios.get(
          `http://localhost:5000/api/invoice/getinvoice/${invoiceId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        setBillFields(updated.data.userInvoice?.billFields || []);

        // Notify live preview to refetch
        window.dispatchEvent(new Event("invoice-updated"));
      } catch (err: any) {
        console.error("Error deleting bill field:", err);
        alert(err.response?.data?.msg || "Failed to delete field");
      } finally {
        isDeletingRef.current = false;
      }
    },
    [invoiceId, billFields]
  );

  // ============================================================
  //                      AUTO SAVE (PATCH)
  // ============================================================
  useEffect(() => {
    if (!invoiceId || newInvoiceId || isDeletingRef.current) return;

    (async () => {
      try {
        await axios.patch(
          `http://localhost:5000/api/invoice/update/${invoiceId}`,
          debounceData,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        // Notify live preview
        window.dispatchEvent(new Event("invoice-updated"));
      } catch (err: any) {
        if (err.response?.status === 404) {
          console.log("Invoice missing → recreating");
          localStorage.removeItem("invoiceId");

          const res = await axios.post(
            "http://localhost:5000/api/invoice/create",
            debounceData,
            {
              headers: {
                Authorization: `Bearer ${localStorage.getItem("token")}`,
              },
            }
          );

          setNewInvoiceId(res.data._id);
          localStorage.setItem("invoiceId", res.data._id);
          window.dispatchEvent(new Event("invoice-updated"));
        } else {
          console.error("Update error:", err);
        }
      }
    })();
  }, [debounceData, invoiceId]);
  return (
    <>
      <Accordion title="Invoice Details" isOpen={isOpen} onToggle={onToggle}>
        <div className="space-y-4">
          <div className="grid grid-cols-3 items-center gap-4">
            <div className="flex flex-col w-full space-y-2">
              <label className="text-xs font-medium">Currency</label>
              <Currency
                width="w-full"
                onChange={(val) => setCurrency(val.value)}
              />
              <span className="flex items-center gap-2">
                <CircleAlert size={14} color="gray" />
                <p className="font-normal text-[10px]  text-gray-500">
                  Currency code for the invoice
                </p>
              </span>
            </div>
            <div className="flex flex-col w-full space-y-2">
              <label className="text-xs font-medium">Dark Mode</label>
              <InvoiceType types={types} width="w-full" onChange={setMode} />
              <span className="flex items-center gap-2">
                <CircleAlert size={14} color="gray" />
                <p className="font-normal text-[10px]  text-gray-500">
                  Dark mode for the invoice
                </p>
              </span>
            </div>
            <div className="flex flex-col w-full space-y-1">
              <label className="text-xs font-medium">Theme Color</label>
              <div className="flex items-center">
                <ColorPicker
                  size="large"
                  style={{
                    border: "none",
                    background: "none",
                    boxShadow: "none",
                    margin: "0px",
                  }}
                  format={formatHex}
                  value={colorHex}
                  onChange={(value) => {
                    const hex =
                      typeof value === "string" ? value : value.toHexString();
                    setColorHex(hex);
                  }}
                  onFormatChange={setFormatHex}
                />

                <div className="border py-1 w-full bg-[#1b1b1d] px-2 border-[#363638] rounded-lg">
                  {hexString}
                </div>
              </div>
              <span className="flex items-center gap-2">
                <CircleAlert size={14} color="gray" />
                <p className="font-normal text-[10px]  text-gray-500">
                  orks in white mode only
                </p>
              </span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <TitleInputBox
                title="Invoice Prefix"
                placeholder="Invoice INV-"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
              />
              <span className="flex items-center gap-2 mt-1">
                <CircleAlert size={14} color="gray" />
                <p className="font-normal text-[10px]  text-gray-500">
                  Prefix for invoice number
                </p>
              </span>
            </div>
            <div>
              <TitleInputBox
                title="Serial Number"
                placeholder="0001"
                value={invoiceSerialNumber}
                onChange={(e) => setInvoiceSerialNumber(e.target.value)}
              />
              <span className="flex items-center gap-2 mt-1">
                <CircleAlert size={14} color="gray" />
                <p className="font-normal text-[10px]  text-gray-500">
                  Invoice serial number
                </p>
              </span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {/* The DatePicker all are hepl of AI */}
            <div>
              <DatePicker
                style={{
                  width: "100%",
                  background: "#18181b",
                  border: "1px solid #363638",
                  borderRadius: "8px",
                  color: "white",
                  fontWeight: "revert",
                }}
                format={(value) => value.format("DD/MM/YYYY")}
                placeholder="Select date"
                value={invoiceDate}
                onChange={handleInvoiceDateChange}
                showToday={false}
                prefix={<CalendarDays size={16} color="#9ca3af" />}
              />
              <span className="flex items-center gap-2 mt-1">
                <CircleAlert size={14} color="gray" />
                <p className="font-normal text-[10px]  text-gray-500">
                  Date when invoice is issued
                </p>
              </span>
            </div>
            <div>
              <DatePicker
                style={{
                  width: "100%",
                  background: "#18181b",
                  border: "1px solid #363638",
                  borderRadius: "8px",
                  color: "white",
                  fontWeight: "revert",
                }}
                format={(value) => value.format("DD/MM/YYYY")}
                placeholder="Pick a Date"
                value={dueDate}
                onChange={handleDueDateChange}
                showToday={false}
                prefix={<CalendarDays size={16} color="#9ca3af" />}
              />
              <span className="flex items-center gap-2 mt-1">
                <CircleAlert size={14} color="gray" />
                <p className="font-normal text-[10px]  text-gray-500">
                  Date when payment is due
                </p>
              </span>
            </div>
          </div>
          <div>
            <div className="space-y-2">
              <div className="flex gap-2">
                <label className="text-xs">Payment Terms</label>
                <span className="bg-[#2a2a2b] rounded-xl text-[10px] px-1">
                  Optional
                </span>
              </div>
              <input
                type="text"
                className="w-full border bg-[#18181b] border-[#363638] rounded-lg px-3 py-1 text-sm placeholder:text-[#7b7b7c] text-white"
                placeholder="50% of total amount upfront"
                onChange={(e) => setPaymentTerms(e.target.value)}
              />
            </div>
          </div>
          <div>
            <BillField inputs={billFields} onChange={setBillFields} />
          </div>
        </div>
      </Accordion>
    </>
  );
};

export default InvoiceDetail;

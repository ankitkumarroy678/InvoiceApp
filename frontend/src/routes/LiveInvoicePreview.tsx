import axios from "axios";
import { forwardRef, useEffect, useRef, useState } from "react";
import dayjs from "dayjs";

interface InvoiceDetailType {
  _id: string;
  userId: string;
  status: string;
  paidAt: string | null;
  items: any[];
  billFields: any[];
  clientAddress: string;
  clientName: string;
  colorHex: string;
  companyAddress: string;
  companyName: string;
  createdAt: string;
  currency: string;
  dueDate: string;
  fields: any[];
  invoiceDate: string;
  invoiceNumber: string;
  invoiceSerialNumber: string;
  paymentTerms: string;
  __v: number;
}

const LiveInvoicePreview = forwardRef<HTMLDivElement>((_props: any, ref) => {
  const [invoiceDetail, setInvoiceDetail] = useState<InvoiceDetailType | null>(
    null
  );
  const isFetchingRef = useRef(false);

  const formatDisplayDate = (date?: string | null) => {
    if (!date) return "-";
    const parsed = dayjs(date);
    return parsed.isValid() ? parsed.format("DD/MM/YYYY") : date;
  };

  const invoiceId = localStorage.getItem("invoiceId");

  // -----------------------------------------------------
  // FUNCTION: Fetch Invoice Once
  // -----------------------------------------------------
  const fetchInvoice = async () => {
    if (!invoiceId) return;
    if (isFetchingRef.current) return; // Prevent duplicate calls

    isFetchingRef.current = true;

    try {
      const res = await axios.get(
        `http://localhost:5000/api/invoice/getinvoice/${invoiceId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      setInvoiceDetail(res.data.userInvoice);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      isFetchingRef.current = false;
    }
  };

  // -----------------------------------------------------
  // 1. Initial Fetch
  // -----------------------------------------------------
  useEffect(() => {
    fetchInvoice();
  }, []);

  // -----------------------------------------------------
  // 2. Listen for client updates
  // -----------------------------------------------------
  useEffect(() => {
    const handler = () => {
      fetchInvoice(); // fetch on update
    };

    window.addEventListener("invoice-updated", handler);

    return () => window.removeEventListener("invoice-updated", handler);
  }, []);

  // -----------------------------------------------------
  // 3. Refetch if invoiceId changes
  // -----------------------------------------------------
  useEffect(() => {
    fetchInvoice();
  }, [invoiceId]);

  // -----------------------------------------------------
  // 4. Refetch when user comes back to tab
  // -----------------------------------------------------
  useEffect(() => {
    const onFocus = () => fetchInvoice();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  return (
    <div
      className="bg-white w-[582px] h-[832px] text-black flex flex-col"
      ref={ref}
    >
      {/* Main Content - takes up available space */}
      <div className="flex-1 p-4 space-y-3 overflow-auto">
        {/* Top Header */}
        <div>
          <h1 className="text-lg font-mono text-[#635cff]">
            {invoiceDetail?.invoiceNumber || "Invoice #"}
          </h1>
        </div>

        {/* Invoice Details */}
        <div>
          <div className="flex w-full">
            <p className="w-26 text-[9px] font-medium">Serial Number</p>
            <p className="text-[10px] text-gray-400">
              {invoiceDetail?.invoiceSerialNumber || "-"}
            </p>
          </div>
          <div className="flex w-full">
            <p className="w-26 text-[9px] font-medium">Date</p>
            <p className="text-[10px] text-gray-400">
              {formatDisplayDate(invoiceDetail?.invoiceDate)}
            </p>
          </div>
          {invoiceDetail?.dueDate && (
            <div className="flex w-full">
              <p className="w-26 text-[9px] font-medium">Due Date</p>
              <p className="text-[10px] text-gray-400">
                {formatDisplayDate(invoiceDetail?.dueDate)}
              </p>
            </div>
          )}
          {invoiceDetail?.paymentTerms && (
            <div className="flex w-full">
              <p className="w-26 text-[9px] font-medium">Payment terms</p>
              <p className="text-[10px] text-gray-400">
                {invoiceDetail.paymentTerms}
              </p>
            </div>
          )}
          <div className="flex w-full">
            <p className="w-26 text-[9px] font-medium">Currency</p>
            <p className="text-[10px] text-gray-400">
              {invoiceDetail?.currency || "-"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="bg-[#f5f5f5] p-2 space-y-1 rounded-sm">
            <p className="text-xs text-[#635cff] font-medium">Billed By</p>
            <p className="text-[9px] font-medium">
              {invoiceDetail?.companyName || "-"}
            </p>
            <p className="text-[9px] text-gray-400">
              {invoiceDetail?.companyAddress || "-"}
            </p>
            {invoiceDetail?.fields
              ?.filter((field) => field.section === "Company")
              ?.map((field: any) => (
                <p
                  key={field._id ?? `${field.label}-${field.value}`}
                  className="text-[9px] font-medium"
                >
                  {field.label} {field.value}
                </p>
              ))}
          </div>

          <div className="bg-[#f5f5f5] p-2 space-y-1 rounded-sm">
            <p className="text-xs text-[#635cff] font-medium">Billed to</p>
            <p className="text-[9px] font-medium">
              {invoiceDetail?.clientName || "-"}
            </p>
            <p className="text-[9px] text-gray-400">
              {invoiceDetail?.clientAddress || "-"}
            </p>
            {invoiceDetail?.fields
              ?.filter((field) => field.section === "Client")
              ?.map((field: any) => (
                <p
                  key={field._id ?? `${field.label}-${field.value}`}
                  className="text-[9px] font-medium"
                >
                  {field.label} {field.value}
                </p>
              ))}
          </div>
        </div>

        {/* Items Headers */}
        <div>
          <div className="bg-[#635cff] text-[7px] font-medium py-1.5 px-2 flex justify-between items-center text-white rounded-[3px]">
            <p>Item</p>
            <div className="flex font-medium gap-20 pr-3 text-[7px]">
              <p>Qty</p>
              <p>Price</p>
              <p>Total</p>
            </div>
          </div>

          {/* Items */}
          {(invoiceDetail?.items ?? []).map((item: any, idx: number) => (
            <div key={item._id ?? idx} className="space-y-1">
              <div className="text-[7px] font-medium mt-2 px-2 flex  text-black rounded-[3px]">
                <div className="min-w-79 max-w-[60%]">
                  <p className="truncate">{item.itemName}</p>
                  <p className="text-gray-400 truncate">
                    {item.itemDescription}
                  </p>
                </div>
                <div className=" grid grid-cols-3 gap-20 font-medium text-[7px]">
                  <p className="truncate text-right">{item.quantity}</p>
                  <p className="truncate text-right">${item.price}</p>
                  <p className="truncate text-right">${item.total}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer - stays at bottom */}
      <div className="p-4 pt-0">
        <div className="grid grid-cols-2">
          <div></div>
          <div className="text-[9px] space-y-1">
            <div className="flex justify-between font-medium">
              <p>Subtotal</p>
              <p>
                $
                {invoiceDetail
                  ? (invoiceDetail.items || [])
                      .reduce(
                        (sum: number, it: any) => sum + Number(it.total || 0),
                        0
                      )
                      .toFixed(2)
                  : "0.00"}
              </p>
            </div>

            {invoiceDetail?.billFields.map((item) => (
              <div className="flex justify-between text-[9px]">
                <p className="font-medium text-[9px]">{item.label}</p>
                <div className="flex gap-1">
                  {item.types === "Fixed" ? (
                    <p>${item.value}.00</p>
                  ) : (
                    <p>{item.value} %</p>
                  )}
                </div>
              </div>
            ))}

            <div className="border-t border-gray-300 my-1"></div>
            <div className="flex justify-between font-bold">
              <p>Total</p>
              <p>
                $
                {invoiceDetail
                  ? (invoiceDetail.items || [])
                      .reduce(
                        (sum: number, it: any) => sum + Number(it.total || 0),
                        0
                      )
                      .toFixed(2)
                  : "0.00"}
              </p>
            </div>
            <div className="mt-2 space-y-0.5">
              <p className="text-gray-500">Invoice Total (in words)</p>
              <p className="font-medium">—</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export default LiveInvoicePreview;

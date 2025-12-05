import { CircleAlert, ImagePlus, Pen } from "lucide-react";
import Accordion from "./Accordion";
import {
  AddressinputBox,
  ClientFiledInput,
  TitleInputBox,
} from "./InputsFields";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { useDebounce } from "./Debounce";

interface Props {
  isOpen: boolean;
  onToggle: () => void;
  invoiceId: string | null;
}
interface BillField {
  section: string;
  label: string;
  value: string;
}
const CompanyDetail = ({ isOpen, onToggle, invoiceId }: Props) => {
  const [fields, setFields] = useState<BillField[]>([]);
  const [companyName, setCompanyName] = useState("Invoicely Ltd");
  const [companyAddress, setCompanyAddress] = useState(
    "123 Main St, Anytown, USA"
  );
  const [newInvoiceId, setNewInvoiceId] = useState<string | null>(null);

  const isDeletingRef = useRef(false);

  // ============================================================
  //              FORM DATA + DEBOUNCE
  // ============================================================
  const formData = useMemo(
    () => ({ companyName, companyAddress, fields }),
    [companyName, companyAddress, fields]
  );

  const debounceData = useDebounce(formData);

  // ============================================================
  //              DELETE FIELD HANDLER (Same as Client)
  // ============================================================
  const handleDeleteField = useCallback(
    async (localIndex: number) => {
      if (!invoiceId) return;

      if (isDeletingRef.current) return;
      isDeletingRef.current = true;

      const fieldToDelete = fields[localIndex];

      try {
        // 1️⃣ Fetch full invoice to get DB index
        const response = await axios.get(
          `http://localhost:5000/api/invoice/getinvoice/${invoiceId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        const allFields = response.data.userInvoice?.fields || [];

        // Find correct index
        const dbIndex = allFields.findIndex(
          (field: BillField) =>
            field.section === fieldToDelete.section &&
            field.label === fieldToDelete.label &&
            field.value === fieldToDelete.value
        );

        if (dbIndex === -1) {
          console.warn("Field not found in DB");
          setFields(fields.filter((_, i) => i !== localIndex));
          return;
        }

        // 2️⃣ DELETE request (Company section uses "fields" type too)
        const deleteUrl = `http://localhost:5000/api/invoice/delete/${invoiceId}?type=fields&index=${dbIndex}`;

        await axios.delete(deleteUrl, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        // 3️⃣ Refetch updated invoice
        const updated = await axios.get(
          `http://localhost:5000/api/invoice/getinvoice/${invoiceId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        // Only keep Company section
        const updatedFields = (updated.data.userInvoice?.fields || []).filter(
          (field: BillField) => field.section === "Company"
        );

        setFields(updatedFields);

        // 🔥 Notify LivePreview
        window.dispatchEvent(new Event("invoice-updated"));
      } catch (err: any) {
        console.error("Delete error:", err);
        alert(err.response?.data?.msg || "Failed to delete field");
      } finally {
        isDeletingRef.current = false;
      }
    },
    [invoiceId, fields]
  );

  // ============================================================
  //                 AUTO-SAVE (PATCH)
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

        // Notify preview to refetch
        window.dispatchEvent(new Event("invoice-updated"));
      } catch (err: any) {
        if (err.response?.status === 404) {
          console.warn("Invoice deleted, recreating...");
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

          // Notify preview
          window.dispatchEvent(new Event("invoice-updated"));
        } else {
          console.error("Update error:", err);
        }
      }
    })();
  }, [debounceData, invoiceId]);

  return (
    <>
      <Accordion title="Company Details" isOpen={isOpen} onToggle={onToggle}>
        <div className="space-y-2">
          <div className="flex gap-2 ">
            <div className="w-full space-y-3">
              <h1 className="text-xs">Company Logo</h1>
              <div className="space-y-2 flex flex-col justify-center items-center rounded-lg border border-dashed border-[#363638] w-full h-60 hover:bg-[#18181b]">
                <div className="bg-[#27272a] w-9 h-9 rounded-full flex justify-center items-center">
                  <ImagePlus size={15} />
                </div>
                <p className="text-xs font-medium">Select Image From Assets</p>
                <p className="text-[10px] text-[#828285]">Type: logo</p>
                <input type="image" src="" alt="" className="" />
              </div>
            </div>
            <div className="w-full space-y-3">
              <h1 className="text-xs font-medium">Company Signature</h1>
              <div className="space-y-2 flex flex-col justify-center items-center rounded-lg border border-dashed border-[#363638] w-full h-60 hover:bg-[#18181b]">
                <div className="bg-[#27272a] w-9 h-9 rounded-full flex justify-center items-center">
                  <Pen size={15} />
                </div>
                <p className="text-xs font-medium">Select Image From Assets</p>
                <p className="text-[10px] text-[#828285]">Type: signature</p>
                <input type="image" src="" alt="" className="" />
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <div>
              <TitleInputBox
                title="Company Name"
                placeholder="Jhon Doe Ltd."
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
              <span className="flex items-center gap-2">
                <CircleAlert size={14} color="gray" />
                <p className="font-normal text-[10px]  text-gray-500">
                  Name of your company
                </p>
              </span>
            </div>
            <AddressinputBox
              title="Company Address"
              placeholder="123 Business St, City , Country"
              value={companyAddress}
              onChange={(e) => setCompanyAddress(e.target.value)}
            />
            <ClientFiledInput
              inputs={fields}
              onChange={setFields}
              section="Company"
              onDelete={handleDeleteField}
            />
          </div>
        </div>
      </Accordion>
    </>
  );
};

export default CompanyDetail;

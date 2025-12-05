import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import Accordion from "./Accordion";
import {
  AddressinputBox,
  ClientFiledInput,
  TitleInputBox,
} from "./InputsFields";
import axios from "axios";
import { useDebounce } from "./Debounce";

interface Props {
  isOpen: boolean;
  onToggle: () => void;
  invoiceId: string | null;
}

interface InputField {
  section: string;
  label: string;
  value: string;
}

let isCreatingInvoice = false;

const ClientDetails = ({ isOpen, onToggle, invoiceId }: Props) => {
  const [clientName, setClientName] = useState("John Doe");
  const [clientAddress, setClientAddress] = useState(
    "456 Second St, Anytown, USA"
  );
  const [fields, setFields] = useState<InputField[]>([]);
  const [newInvoiceId, setNewInvoiceId] = useState<string | null>(null);

  const isDeletingRef = useRef(false);

  const formData = useMemo(
    () => ({ clientName, clientAddress, fields }),
    [clientName, clientAddress, fields]
  );

  const debounceData = useDebounce(formData);

  // ============================================================
  //                    DELETE FIELD HANDLER
  // ============================================================
  const handleDeleteField = useCallback(
    async (localIndex: number) => {
      if (!invoiceId) return;

      if (isDeletingRef.current) return;
      isDeletingRef.current = true;

      const fieldToDelete = fields[localIndex];

      try {
        // Get full invoice to find correct DB index
        const response = await axios.get(
          `http://localhost:5000/api/invoice/getinvoice/${invoiceId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        const allFields = response.data.userInvoice?.fields || [];

        // Find correct index inside DB
        const dbIndex = allFields.findIndex(
          (field: InputField) =>
            field.section === fieldToDelete.section &&
            field.label === fieldToDelete.label &&
            field.value === fieldToDelete.value
        );

        if (dbIndex === -1) {
          console.warn("Field not found in DB.");
          setFields(fields.filter((_, i) => i !== localIndex));
          return;
        }

        // Call backend delete API (query params)
        const deleteUrl = `http://localhost:5000/api/invoice/delete/${invoiceId}?type=fields&index=${dbIndex}`;

        await axios.delete(deleteUrl, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        // Refetch updated invoice
        const updated = await axios.get(
          `http://localhost:5000/api/invoice/getinvoice/${invoiceId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        const updatedFields = (updated.data.userInvoice?.fields || []).filter(
          (field: InputField) => field.section === "Client"
        );

        setFields(updatedFields);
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
  //                    AUTO UPDATE (PATCH)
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

        // 🔥 Notify LivePreview that data was updated
        window.dispatchEvent(new Event("invoice-updated"));
      } catch (err: any) {
        if (err.response?.status === 404) {
          console.warn("Invoice deleted mid-session, recreating...");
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

          // Also notify preview
          window.dispatchEvent(new Event("invoice-updated"));
        } else {
          console.error("Error updating invoice:", err);
        }
      }
    })();
  }, [debounceData, invoiceId]);

  // ============================================================
  //                    RENDER
  // ============================================================
  return (
    <Accordion title="Client Details" isOpen={isOpen} onToggle={onToggle}>
      <div className="space-y-2">
        <TitleInputBox
          title="Client Name"
          placeholder="John Doe"
          value={clientName}
          onChange={(e) => setClientName(e.target.value)}
        />

        <AddressinputBox
          title="Client Address"
          placeholder="456 Second St, City, Country"
          value={clientAddress}
          onChange={(e) => setClientAddress(e.target.value)}
        />

        <ClientFiledInput
          inputs={fields}
          onChange={setFields}
          section="Client"
          onDelete={handleDeleteField}
        />
      </div>
    </Accordion>
  );
};

export default ClientDetails;

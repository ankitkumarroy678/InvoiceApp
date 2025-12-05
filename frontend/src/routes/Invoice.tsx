import axios from "axios";
import dayjs from "dayjs";
import { ChevronDown, Hourglass, Package, Trash2, Edit } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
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
const Invoice = () => {
  const [invoiceDetails, setInvoiceDetails] = useState<InvoiceDetailType[]>([]);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const isFetchingRef = useRef(false);
  const navigate = useNavigate();
  const dropdownRef = useRef<HTMLDivElement>(null);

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
        `http://localhost:5000/api/invoice/invoices`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      setInvoiceDetails(res.data);
      //setInvoiceDetail(res.data.userInvoice);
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

  const handleNewInvoice = async () => {
    try {
      const res = await axios.post(
        "http://localhost:5000/api/invoice/create",
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      localStorage.setItem("invoiceId", res.data._id);
      navigate("/create");
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    const onFocus = () => fetchInvoice();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  const data = invoiceDetails.map((value) => value._id);

  console.log(data);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpenDropdownId(null);
      }
    };

    if (openDropdownId) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [openDropdownId]);

  const handleUpdateStatus = async (invoiceId: string) => {
    try {
      // Toggle status between Pending and Paid
      const invoice = invoiceDetails.find((inv) => inv._id === invoiceId);
      const newStatus = invoice?.status === "Pending" ? "Paid" : "Pending";
      const paidAt = newStatus === "Paid" ? new Date().toISOString() : null;

      await axios.patch(
        `http://localhost:5000/api/invoice/update/${invoiceId}`,
        { status: newStatus, paidAt },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      setOpenDropdownId(null);
      fetchInvoice();
      window.dispatchEvent(new Event("invoice-updated"));
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Failed to update status");
    }
  };

  const handleEditInvoice = (invoiceId: string) => {
    localStorage.setItem("invoiceId", invoiceId);
    setOpenDropdownId(null);
    navigate("/create");
  };

  const handleDeleteInvoice = async (invoiceId: string) => {
    if (!confirm("Are you sure you want to delete this invoice?")) {
      return;
    }

    try {
      await axios.delete(
        `http://localhost:5000/api/invoice/full/${invoiceId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      setOpenDropdownId(null);
      // Remove the deleted invoice from the list
      setInvoiceDetails((prev) =>
        prev.filter((invoice) => invoice._id !== invoiceId)
      );
      window.dispatchEvent(new Event("invoice-updated"));
    } catch (error: any) {
      console.error("Error deleting invoice:", error);
      const errorMessage =
        error.response?.data?.msg || "Failed to delete invoice";
      alert(errorMessage);
    }
  };
  return (
    <div className="space-y-4 ">
      <div className="mx-5 rounded-lg border border-[#27272a]">
        <table className="w-full">
          <thead className="bg-[#18181b]">
            <tr>
              <th className="text-[12px] font-medium text-left px-4 py-2">
                Storage
              </th>
              <th className="text-[12px] font-medium text-left px-4 py-2">
                ID
              </th>
              <th className="text-[12px] font-medium text-left px-4 py-2">
                Serial No
              </th>
              <th className="text-[12px] font-medium text-right px-4 py-2">
                Total
              </th>
              <th className="text-[12px] font-medium text-right px-4 py-2">
                Items
              </th>
              <th className="text-[12px] font-medium text-left px-4 py-2">
                Status
              </th>
              <th className="text-[12px] font-medium text-left px-4 py-2">
                Created At
              </th>
              <th className="text-[12px] font-medium text-left px-4 py-2">
                Paid At
              </th>
              <th className="text-[12px] font-medium text-right px-4 py-2">
                Actions
              </th>
            </tr>
          </thead>
          {invoiceDetails.map((value) => (
            <tbody
              key={value._id}
              className="text-[12px] divide-y  divide-gray-700"
            >
              <tr>
                <td className="text-[12px] px-4 py-3 w-15">
                  <div className="text-[12px] bg-[#141322] flex items-center gap-2  text-[#5a5cff]  px-2 py-0.5  rounded-md">
                    <Package size={13} />
                    <span className="font-medium">Local</span>
                  </div>
                </td>
                <td className="text-[12px] px-4 py-3 text-[#7b7b7c]">
                  {value._id}
                </td>
                <td className="text-[12px] px-4 py-3">
                  {value.invoiceNumber}
                  {value.invoiceSerialNumber}
                </td>
                <td className="text-[12px] px-4 py-3 text-right">
                  $
                  {value.items
                    ? (value.items || [])
                        .reduce(
                          (sum: number, it: any) => sum + Number(it.total || 0),
                          0
                        )
                        .toFixed(2)
                    : "0.00"}
                </td>
                <td className="text-[12px] px-4 py-3 text-right">
                  <span className="flex items-center justify-end gap-1">
                    <span>🧾</span> {value.items?.length || 0}
                  </span>
                </td>
                <td className="text-[12px] px-4 py-3 w-15">
                  <div
                    className={`text-[12px] flex items-center gap-1 ${
                      value.paidAt === null
                        ? "bg-[#2d2717] text-[#ffb909]"
                        : "bg-[#15291f] text-[#3baf66]"
                    } px-2  rounded`}
                  >
                    <Hourglass size={12} />
                    <span className="font-medium">
                      {value.dueDate ? "Success" : "Pending"}
                    </span>
                  </div>
                </td>
                <td className="text-[12px] px-4 py-3  text-[#7b7b7c]">
                  {formatDisplayDate(value.createdAt)}
                </td>

                <td className="text-[12px] px-4 py-3">
                  {value.paidAt === null ? (
                    <div className="text-[12px] bg-[#141322] w-15 flex items-center px-2 py-0.5  rounded-md">
                      <span className="font-medium text-[#7b7b7c]">Unpaid</span>
                    </div>
                  ) : (
                    formatDisplayDate(value.paidAt)
                  )}
                </td>
                <td className="text-[12px] px-4 py-3 text-right relative">
                  <div ref={dropdownRef} className="relative inline-block">
                    <button
                      onClick={() =>
                        setOpenDropdownId(
                          openDropdownId === value._id ? null : value._id
                        )
                      }
                      className="text-[12px] bg-[#242427] px-3 py-1.5 cursor-pointer rounded-md flex items-center gap-1 hover:bg-[#2a2a2d] transition-colors"
                    >
                      View
                      <ChevronDown
                        size={12}
                        className={`transition-transform ${
                          openDropdownId === value._id ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {openDropdownId === value._id && (
                      <div className="absolute right-0 mt-1 w-40 bg-[#1b1b1d] border border-[#363638] rounded-md shadow-lg z-10">
                        <button
                          onClick={() => handleEditInvoice(value._id)}
                          className="w-full text-left px-3 py-2 text-[12px] hover:bg-[#242427] flex items-center gap-2 text-white transition-colors first:rounded-t-md"
                        >
                          <Edit size={14} />
                          Edit
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(value._id)}
                          className="w-full text-left px-3 py-2 text-[12px] hover:bg-[#242427] flex items-center gap-2 text-white transition-colors"
                        >
                          <Hourglass size={14} />
                          Update Status
                        </button>
                        <button
                          onClick={() => handleDeleteInvoice(value._id)}
                          className="w-full text-left px-3 py-2 text-[12px] hover:bg-[#242427] flex items-center gap-2 text-red-400 transition-colors last:rounded-b-md"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            </tbody>
          ))}
        </table>
      </div>
      <div className="flex justify-between items-center mx-5">
        <div className="text-[#7b7b7c] text-sm ">
          Page <span className="text-white">1</span> Page
        </div>
        <div>
          <button
            className="bg-[#5a53e7] rounded-md pb-1 px-2 border-[#7d78de] border-t-2 cursor-pointer"
            onClick={handleNewInvoice}
          >
            Create new Invoice
          </button>
        </div>
      </div>
    </div>
  );
};

export default Invoice;

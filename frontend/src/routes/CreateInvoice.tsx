import { Archive, Download, FileX2, Triangle } from "lucide-react";
import InvoiceType from "../components/InvoiceType";
import ClientDetails from "../components/ClientDetails";
import CompanyDetail from "../components/CompanyDetail";
import InvoiceDetail from "../components/InvoiceDetail";
import InvoiceItem from "../components/InvoiceItem";
import { useEffect, useRef, useState } from "react";
import LiveInvoicePreview from "./LiveInvoicePreview";
import domtoimage from "dom-to-image";
import jsPDF from "jspdf";
import axios from "axios";

type TypeItem = {
  value: string;
  icon: React.ComponentType<any> | null; // or LucideIcon | null
};

const CreateInvoice = () => {
  const types = [
    { value: "Default", icon: Archive },
    { value: "Vercel", icon: Triangle },
  ];
  const [mode, setMode] = useState<TypeItem>(types[0]);
  const [activeAccordion, setAccordion] = useState<string | null>(null);
  const [invoiceId, setInvoiceId] = useState<string | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  // ✅ Create invoice only once and check if existing one is valid
  useEffect(() => {
    const createNewInvoice = async () => {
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
        setInvoiceId(res.data._id);
        localStorage.setItem("invoiceId", res.data._id);
      } catch (error) {
        console.error("Error creating invoice:", error);
      }
    };

    const checkExistingInvoice = async (id: string) => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/invoice/getinvoice/${id}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        if (res.data) {
          setInvoiceId(id);
          console.log("✅ Found existing invoice:", id);
        } else {
          throw new Error("Invoice not found");
        }
      } catch (err: any) {
        console.warn("Invoice missing or deleted, creating new one...");
        localStorage.removeItem("invoiceId");
        await createNewInvoice();
      }
    };

    const storedId = localStorage.getItem("invoiceId");

    if (storedId) {
      checkExistingInvoice(storedId);
    } else {
      createNewInvoice();
    }
  }, []);

  const handleDownload = async () => {
    const element = previewRef.current;
    if (!element) return;

    try {
      const width = element.offsetWidth;
      const height = element.offsetHeight;
      const scale = 7; // Increse Quality

      const dataUrl = await domtoimage.toPng(element, {
        quality: 1,
        bgcolor: "#ffffff",
        width: width * scale,
        height: height * scale,
        style: {
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          width: `${width}px`,
          height: `${height}px`,
        },
      });

      const img = new Image();

      img.onload = () => {
        const pdf = new jsPDF("p", "mm", "a4");
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();

        const margin = 0; // Small 5mm margin instead of 10mm
        const imgWidth = pdfWidth - margin * 2;
        const imgHeight = (img.height * imgWidth) / img.width;

        if (imgHeight > pdfHeight - margin * 2) {
          const ratio = (pdfHeight - margin * 2) / imgHeight;
          pdf.addImage(
            dataUrl,
            "PNG",
            margin,
            margin,
            imgWidth * ratio,
            imgHeight * ratio,
            undefined,
            "FAST"
          );
        } else {
          pdf.addImage(
            dataUrl,
            "PNG",
            margin,
            margin,
            imgWidth,
            imgHeight,
            undefined,
            "FAST"
          );
        }

        pdf.save("Invoice.pdf");
      };

      img.src = dataUrl;
    } catch (error) {
      console.error("Download failed:", error);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="border-[#212224] border-b-1 pb-2">
        {/* First header Components */}
        <div className="flex justify-between items-center gap-2 px-2">
          <div className="flex gap-2">
            <div className="flex bg-[#18181a] items-center gap-2 rounded-lg w-fit py-1.5 px-3 hover:cursor-pointer">
              <FileX2 color="gray" size={14} />
              <p className="font-bold text-[#7d7d7e] text-sm">Errors</p>
            </div>
            <div className="flex bg-[#18181a] items-center gap-2 rounded-lg w-fit py-1.5 px-3 border-1 border-[#3d3d3f] hover:cursor-pointer">
              <Download color="gray" size={14} />
              <p className="font-semibold text-white text-sm">Import</p>
            </div>
          </div>
          <div className="flex bg-[#635cff] items-center gap-2 rounded-lg w-fit pt-1 pb-2 px-3 border-t-2 border-violet-500 hover:cursor-pointer">
            <Download color="white" size={14} />
            <button
              onClick={handleDownload}
              className="font-semibold text-white text-sm"
            >
              Download
            </button>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 flex-1 overflow-hidden ">
        {/* Main Content */}
        <div className="overflow-y-auto px-3 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <form>
            <div className="flex justify-between items-center px-3 border-[#27272a] border-b-1 py-3">
              <p>Invoice Template</p>
              <InvoiceType types={types} onChange={setMode} />
            </div>
            <CompanyDetail
              isOpen={activeAccordion === "company"}
              onToggle={() =>
                setAccordion(activeAccordion === "company" ? null : "company")
              }
              invoiceId={invoiceId}
            />
            <ClientDetails
              isOpen={activeAccordion === "client"}
              onToggle={() =>
                setAccordion(activeAccordion === "client" ? null : "client")
              }
              invoiceId={invoiceId}
            />
            <InvoiceDetail
              isOpen={activeAccordion === "invoice"}
              onToggle={() =>
                setAccordion(activeAccordion === "invoice" ? null : "invoice")
              }
              invoiceId={invoiceId}
            />
            <InvoiceItem
              isOpen={activeAccordion === "items"}
              onToggle={() =>
                setAccordion(activeAccordion === "items" ? null : "items")
              }
              invoiceId={invoiceId}
            />
          </form>
        </div>
        <div className="border-l border-[#27272a] border-b-1 pl-6 overflow-y-auto p-3 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <LiveInvoicePreview ref={previewRef} />
        </div>
      </div>
    </div>
  );
};

export default CreateInvoice;

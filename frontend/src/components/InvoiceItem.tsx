import { useState, useEffect, useCallback, useRef } from "react";
import Accordion from "./Accordion";
import axios from "axios";
import { Package, Pen, Trash2 } from "lucide-react";

interface Props {
  isOpen: boolean;
  onToggle: () => void;
  invoiceId: string | null;
}
interface ItemField {
  itemName: string;
  itemDescription: string;
  quantity: number;
  price: number;
  total: number;
}

const InvoiceItem = ({ isOpen, onToggle, invoiceId }: Props) => {
  const [value, setValue] = useState(1);
  const [unit, setUnit] = useState(1);
  const [itemName, setItemName] = useState("");
  const [itemDescription, setItemDescription] = useState("");

  const [items, setItems] = useState<ItemField[]>([]);
  const [editIndex, setEditIndex] = useState<number | null>(null); // ⭐ NEW
  const isDeletingRef = useRef(false);

  // Load existing items
  useEffect(() => {
    if (!invoiceId) return;

    const fetchInvoice = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/invoice/getinvoice/${invoiceId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        setItems(res.data.userInvoice?.items || []);
      } catch (error) {
        console.error("Error loading invoice:", error);
      }
    };

    fetchInvoice();
  }, [invoiceId]);

  // ============================================================
  //                    SAVE (Add or Edit)
  // ============================================================
  const handleSaveItem = async () => {
    if (!invoiceId) return alert("Invoice not created yet!");
    if (!itemName.trim()) return alert("Please enter an item name");

    const newItem: ItemField = {
      itemName,
      itemDescription,
      quantity: value,
      price: unit,
      total: value * unit,
    };

    let updatedItems;

    if (editIndex !== null) {
      // ⭐ EDIT EXISTING ITEM
      updatedItems = [...items];
      updatedItems[editIndex] = newItem;
    } else {
      // ⭐ ADD NEW ITEM
      updatedItems = [...items, newItem];
    }

    setItems(updatedItems);

    // Reset form after save
    setItemName("");
    setItemDescription("");
    setValue(1);
    setUnit(1);
    setEditIndex(null);

    try {
      await axios.patch(
        `http://localhost:5000/api/invoice/update/${invoiceId}`,
        { items: updatedItems },
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      );

      window.dispatchEvent(new Event("invoice-updated"));
    } catch (error) {
      console.error("Error updating invoice:", error);
    }
  };

  // ============================================================
  //                    EDIT BUTTON CLICKED
  // ============================================================
  const handleEditItem = (index: number) => {
    const item = items[index];

    setItemName(item.itemName);
    setItemDescription(item.itemDescription);
    setValue(item.quantity);
    setUnit(item.price);
    setEditIndex(index); // ⭐ Set index so Save knows it's edit mode
  };

  // ============================================================
  //                    DELETE ITEM VIA API
  // ============================================================
  const handleDeleteItem = useCallback(
    async (localIndex: number) => {
      if (!invoiceId) return;
      if (isDeletingRef.current) return;

      isDeletingRef.current = true;

      const itemToDelete = items[localIndex];

      try {
        // Step 1: fetch DB version
        const res = await axios.get(
          `http://localhost:5000/api/invoice/getinvoice/${invoiceId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        const allItems = res.data.userInvoice?.items || [];

        // Step 2: locate real dbIndex
        const dbIndex = allItems.findIndex(
          (item: ItemField) =>
            item.itemName === itemToDelete.itemName &&
            item.itemDescription === itemToDelete.itemDescription &&
            item.quantity === itemToDelete.quantity &&
            item.price === itemToDelete.price &&
            item.total === itemToDelete.total
        );

        if (dbIndex === -1) {
          console.warn("Item not found in DB!");
          return;
        }

        // Step 3: delete API
        await axios.delete(
          `http://localhost:5000/api/invoice/delete/${invoiceId}?type=items&index=${dbIndex}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        // Step 4: refresh UI
        const updated = await axios.get(
          `http://localhost:5000/api/invoice/getinvoice/${invoiceId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        setItems(updated.data.userInvoice?.items || []);
        window.dispatchEvent(new Event("invoice-updated"));
      } catch (err: any) {
        console.error("Delete item error:", err);
        alert(err.response?.data?.msg || "Failed to delete item");
      } finally {
        isDeletingRef.current = false;
      }
    },
    [invoiceId, items]
  );

  return (
    <>
      <Accordion title="Invoice Item" isOpen={isOpen} onToggle={onToggle}>
        <div className="space-y-3">
          {/* INPUTS */}
          <div className="flex flex-col space-y-2">
            <label className="text-xs font-semibold">Item Name</label>
            <input
              type="text"
              value={itemName} // ✅ Controlled input
              className="w-full border bg-[#18181b] border-[#363638] rounded-lg px-3 py-1 text-sm text-white"
              placeholder="Item Name"
              onChange={(e) => setItemName(e.target.value)}
            />
          </div>

          <div className="flex flex-col space-y-2">
            <label className="text-xs font-semibold">Item Description</label>
            <input
              type="text"
              value={itemDescription} // ✅ Controlled input
              className="w-full border bg-[#18181b] border-[#363638] rounded-lg px-3 py-1 text-sm text-white"
              placeholder="Item Description"
              onChange={(e) => setItemDescription(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="w-full space-y-1">
              <p className="text-xs">Quantity</p>
              <input
                type="number"
                value={value}
                onChange={(e) => setValue(Number(e.target.value))}
                className="w-full bg-[#18181b] border border-[#363638] rounded-lg px-3 py-1 text-sm text-white"
              />
            </div>

            <div className="w-full space-y-1">
              <p className="text-xs">Unit Price</p>
              <input
                type="number"
                value={unit}
                onChange={(e) => setUnit(Number(e.target.value))}
                className="w-full bg-[#18181b] border border-[#363638] rounded-lg px-3 py-1 text-sm text-white"
              />
            </div>
          </div>

          {/* BUTTONS */}
          <button
            type="button" // ✅ Added type="button" to prevent form submission
            className="w-full bg-[#5a53e7] rounded-lg font-medium py-2 cursor-pointer hover:bg-[#4a43d7]"
            onClick={handleSaveItem}
          >
            {editIndex !== null ? "Save Changes" : "Add Item"}
          </button>

          {/* ITEM LIST UI */}
          <div className="mt-2 ">
            {items.map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between  px-3 py-2 rounded-lg bg-[#18181b] text-white "
              >
                <div className="flex items-center gap-2">
                  <div className="flex items-center justify-center px-4 py-4 rounded-lg bg-[#26262b]">
                    <Package size={22} />
                  </div>
                  <div>
                    <p>{item.itemName}</p>
                    <p className="text-sm text-[#6c6b6b]">
                      {item.itemDescription}
                    </p>
                    <div className="flex text-[11px] gap-1">
                      <p className="text-[#635cff] font-medium">
                        ${item.price}.00
                      </p>
                      <span className="text-[#6c6b6b]">x</span>
                      <p className="text-[#6c6b6b]">{item.quantity} Qty</p>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col justify-between h-full">
                  {/* Buttons Row */}
                  <div className="flex w-full space-x-1">
                    <button
                      type="button"
                      className="px-1 py-1 rounded text-sm hover:bg-[#1e1e22]"
                      onClick={() => handleEditItem(index)}
                    >
                      <Pen size={15} />
                    </button>

                    <button
                      type="button"
                      className="bg-[#f63741] px-1 py-1 rounded text-sm hover:bg-[#cd2830]"
                      onClick={() => handleDeleteItem(index)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  {/* Bottom Text */}
                  <p className="text-xs">Total: {item.total}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Accordion>
    </>
  );
};

export default InvoiceItem;

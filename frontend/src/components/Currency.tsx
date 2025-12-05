import React, { Fragment, useState } from "react";
import {
  Listbox,
  ListboxOption,
  ListboxOptions,
  Transition,
} from "@headlessui/react";
import { ChevronDown, Check } from "lucide-react";
import clsx from "clsx";

interface Currency {
  value: string;
  icon: string;
}
interface CurrencyType {
  onChange: (newInputs: Currency) => void;
  width?: "w-35" | "w-full";
}
const Currency: React.FC<CurrencyType> = ({ width, onChange }) => {
  const types = [
    { value: "USD", icon: "$" },
    { value: "EUR", icon: "€" },
    { value: "AED", icon: "د.إ" },
    { value: "AFN", icon: "؋" },
    { value: "ALL", icon: "Lek" },
    { value: "AMD", icon: "֏" },
    { value: "ARS", icon: "$" },
    { value: "AUD", icon: "A$" },
    { value: "AZN", icon: "₼" },
    { value: "BDT", icon: "৳" },
    { value: "BGN", icon: "лв" },
    { value: "BHD", icon: ".د.ب" },
    { value: "BMD", icon: "$" },
    { value: "BOB", icon: "Bs." },
    { value: "BRL", icon: "R$" },
    { value: "CAD", icon: "C$" },
    { value: "CHF", icon: "₣" },
    { value: "CLP", icon: "$" },
    { value: "CNY", icon: "¥" },
    { value: "COP", icon: "$" },
    { value: "CZK", icon: "Kč" },
    { value: "DKK", icon: "kr" },
    { value: "DOP", icon: "RD$" },
    { value: "EGP", icon: "£" },
    { value: "GBP", icon: "£" },
    { value: "GEL", icon: "₾" },
    { value: "HKD", icon: "HK$" },
    { value: "HUF", icon: "Ft" },
    { value: "IDR", icon: "Rp" },
    { value: "INR", icon: "₹" },
    { value: "ISK", icon: "kr" },
    { value: "JPY", icon: "¥" },
    { value: "KRW", icon: "₩" },
    { value: "KWD", icon: "د.ك" },
    { value: "LKR", icon: "Rs." },
    { value: "MXN", icon: "$" },
    { value: "MYR", icon: "RM" },
    { value: "NOK", icon: "kr" },
    { value: "NZD", icon: "NZ$" },
    { value: "PHP", icon: "₱" },
    { value: "PKR", icon: "₨" },
    { value: "PLN", icon: "zł" },
    { value: "QAR", icon: "ر.ق" },
    { value: "RUB", icon: "₽" },
    { value: "SAR", icon: "ر.س" },
    { value: "SEK", icon: "kr" },
    { value: "SGD", icon: "S$" },
    { value: "THB", icon: "฿" },
    { value: "TRY", icon: "₺" },
    { value: "TWD", icon: "NT$" },
    { value: "UAH", icon: "₴" },
    { value: "VND", icon: "₫" },
    { value: "ZAR", icon: "R" },
  ];
  const [selected, setSelected] = useState(types[0]);
  onChange(selected);
  return (
    <div className={clsx("relative", width)}>
      <Listbox value={selected} onChange={setSelected}>
        <div className="relative">
          {/* Button */}
          <Listbox.Button className="flex justify-between items-center w-full px-3 pt-1 pb-1  border border-[#3d3d3f] rounded-md bg-[#1b1b1d] shadow-sm ">
            <div className="flex items-center gap-2 text-sm font-normal">
              {selected.value}
              <div className="bg-[#222134] h-5 w-7 rounded-sm text-[#635CFF] text-base pb-0.5 font-medium flex justify-center items-center">
                {selected.icon}
              </div>
            </div>
            <ChevronDown size={18} className="text-gray-500" />
          </Listbox.Button>

          {/* Transition & Options must be inside the Listbox */}

          <Transition
            as={Fragment}
            enter="transition ease-out duration-200"
            enterFrom="opacity-0 translate-y-2"
            enterTo="opacity-100 translate-y-0"
            leave="transition ease-in duration-150"
            leaveFrom="opacity-100 translate-y-0"
            leaveTo="opacity-0 translate-y-2"
          >
            <ListboxOptions
              className="absolute z-[9999] bottom-full mb-1 w-full max-h-60 overflow-y-auto
                 bg-[#1b1b1d] border border-[#27272a] rounded-lg shadow-lg p-1"
            >
              {types.map((type, idx) => (
                <ListboxOption
                  key={idx}
                  value={type}
                  className={({ active }) =>
                    `cursor-pointer select-none px-4 py-1 rounded-md text-sm ${
                      active ? "bg-[#27272a] text-white" : "text-white"
                    }`
                  }
                >
                  {({ selected }) => (
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        {/* Make sure type.icon is a React component */}
                        <span>{type.value}</span>
                        {type.icon}
                      </div>
                      {selected && <Check className="w-4 h-4 text-blue-500" />}
                    </div>
                  )}
                </ListboxOption>
              ))}
            </ListboxOptions>
          </Transition>
        </div>
      </Listbox>
    </div>
  );
};

export default Currency;

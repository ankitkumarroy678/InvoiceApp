import { Fragment, useEffect, useState } from "react";
import {
  Listbox,
  ListboxOption,
  ListboxOptions,
  Transition,
} from "@headlessui/react";
import { Check, ChevronDown, type LucideIcon } from "lucide-react";
import clsx from "clsx";

type TypeItem = {
  value: string;
  icon: LucideIcon | null;
};

type InvoiceTypeProps = {
  types: TypeItem[];
  width?: "w-32" | "w-full";
  onChange: (newInputs: TypeItem) => void;
  defaultValue?: TypeItem; // ✅ Add this prop
};

const InvoiceType: React.FC<InvoiceTypeProps> = ({
  types,
  width = "w-32",
  onChange,
  defaultValue, // ✅ Accept default value
}) => {
  // ✅ Initialize with defaultValue if provided
  const [selected, setSelected] = useState(defaultValue || types[0]);

  // ✅ Update selected when defaultValue changes (for editing scenarios)
  useEffect(() => {
    if (defaultValue) {
      setSelected(defaultValue);
    }
  }, [defaultValue]);

  // ✅ Handle selection change
  const handleChange = (newValue: TypeItem) => {
    setSelected(newValue);
    onChange(newValue); // Call onChange immediately when user selects
  };

  return (
    <div className={clsx("relative", width)}>
      <Listbox value={selected} onChange={handleChange}>
        {" "}
        {/* ✅ Use handleChange */}
        <div className="relative">
          {/* Button */}
          <Listbox.Button className="flex justify-between items-center w-full px-3 pt-1 pb-1 border border-[#3d3d3f] rounded-md bg-[#1b1b1d] shadow-sm">
            <div className="flex items-center gap-2 text-sm font-normal">
              {selected.icon && <selected.icon size={12} />}
              {selected.value}
            </div>
            <ChevronDown size={18} className="text-gray-500" />
          </Listbox.Button>

          <Transition
            as={Fragment}
            enter="transition ease-out duration-100"
            enterFrom="opacity-0 -translate-y-2"
            enterTo="opacity-100 translate-y-0"
            leave="transition ease-in duration-100"
            leaveFrom="opacity-100 translate-y-0"
            leaveTo="opacity-0 -translate-y-2"
          >
            <ListboxOptions className="absolute z-10 mt-1 w-full bg-[#1b1b1d] border border-[#27272a] rounded-lg shadow-lg p-1">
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
                        {type.icon && <type.icon size={15} />}
                        <span>{type.value}</span>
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

export default InvoiceType;

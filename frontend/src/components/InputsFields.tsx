import React, { useState } from "react";
import { CircleAlert, Trash2 } from "lucide-react";
import InvoiceType from "./InvoiceType";

type InputBoxTypes = {
  title: string;
  placeholder: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  value: string;
};
export const TitleInputBox = ({
  title,
  placeholder,
  onChange,
  value,
}: InputBoxTypes) => {
  return (
    <div className="flex flex-col space-y-2">
      <label className="text-xs font-semibold">{title}</label>
      <input
        type="text"
        className="w-full border bg-[#18181b] border-[#363638] rounded-lg px-3 py-1 text-sm placeholder:text-[#656564] text-white"
        placeholder={placeholder}
        onChange={onChange}
        value={value}
      />
    </div>
  );
};

type AddressInputBoxTypes = {
  title: string;
  placeholder: string;
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  value: string;
};

export const AddressinputBox = ({
  title,
  placeholder,
  onChange,
  value,
}: AddressInputBoxTypes) => {
  return (
    <div className="flex flex-col space-y-2">
      <label className="text-xs font-semibold">{title}</label>
      <textarea
        className="w-full min-h-20 bg-[#18181b] resize-none border border-[#363638] rounded-lg px-3 py-1 text-sm placeholder:text-[#656564] text-white"
        placeholder={placeholder}
        onChange={onChange}
        value={value}
      />
    </div>
  );
};

interface InputField {
  section: string;
  label: string;
  value: string;
}
interface ClientFieldInputPorps {
  inputs: InputField[];
  onChange: (newInputs: InputField[]) => void;
  section: string;
  onDelete?: (index: number) => void;
}

export const ClientFiledInput: React.FC<ClientFieldInputPorps> = ({
  inputs,
  onChange,
  section,
  onDelete,
}) => {
  const addInput = () => {
    onChange([...inputs, { label: "", value: "", section: section }]);
  };

  const handleChange = (
    index: number,
    key: "label" | "value",
    value: string
  ) => {
    const updateInputs = [...inputs];
    updateInputs[index][key] = value;
    onChange(updateInputs);
  };

  const deleteInput = async (index: number, e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();

    if (onDelete) {
      // Use the provided delete handler (which will call API)
      try {
        await onDelete(index);
      } catch (error) {
        console.error("Error in delete handler:", error);
      }
    } else {
      // Fallback to local state update only
      const filtered = inputs.filter((_, i) => i !== index);
      onChange(filtered);
    }
  };
  return (
    <div className="flex flex-col space-y-2">
      <label className="text-xs font-semibold">Client Fileds</label>
      {inputs.map((input, index) => (
        <div key={index} className="flex gap-2 space-y-2 items-center">
          <div className="w-full space-y-1">
            <p className="text-xs">Label</p>
            <input
              key={index}
              type="text"
              value={input.label}
              placeholder={"Label"}
              onChange={(e) => handleChange(index, "label", e.target.value)}
              className="w-full bg-[#18181b] border border-[#363638] rounded-lg px-3 py-1 text-sm text-white"
            />
            <span className="flex items-center gap-2">
              <CircleAlert size={14} color="gray" />
              <p className="font-light text-xs text-gray-400">
                Enter the label for the field
              </p>
            </span>
          </div>
          <div className="w-full space-y-1">
            <p className="text-xs">Value</p>
            <input
              key={index}
              type="text"
              value={input.value}
              placeholder={`Value`}
              onChange={(e) => handleChange(index, "value", e.target.value)}
              className="w-full border bg-[#18181b] border-[#363638] rounded-lg px-3 py-1 text-sm text-white"
            />
            <span className="flex items-center gap-2">
              <CircleAlert size={14} color="gray" />
              <p className="font-light text-xs text-gray-400">
                Enter the label for the field
              </p>
            </span>
          </div>
          <div className="bg-red-500 rounded-lg pt-1 px-2 hover:bg-red-400 ">
            <button
              type="button"
              className="cursor-pointer "
              onClick={(e) => deleteInput(index, e)}
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={addInput}
        className="w-full text-sm font-semibold p-1 bg-[#1b1b1d] border border-dashed border-[#363638] rounded-lg cursor-pointer"
      >
        Add New Field
      </button>
    </div>
  );
};

interface BillField {
  label: string;
  types: string;
  value: string;
}
interface BillFieldProps {
  inputs: BillField[];
  onChange: (newInputs: BillField[]) => void;
}
type TypeItem = {
  value: string;
  icon: React.ComponentType<any> | null; // or LucideIcon | null
};

export const BillField: React.FC<BillFieldProps> = ({ inputs, onChange }) => {
  const addInput = () => {
    onChange([...inputs, { label: "", types: "", value: "" }]);
  };

  const types = [
    { value: "Fixed", icon: null },
    { value: "Percentage", icon: null },
  ];

  const [mode, setMode] = useState<TypeItem>(types[0]);

  const handleChange = (
    index: number,
    key: "label" | "types" | "value",
    value: string
  ) => {
    const newInput = [...inputs];
    newInput[index][key] = value;
    onChange(newInput);
  };
  const deleteInput = (index: number) => {
    const filtered = inputs.filter((_, i) => i !== index);
    onChange(filtered);
  };
  return (
    <div className="flex flex-col space-y-2">
      <label className="text-xs font-semibold">Client Fileds</label>
      {inputs.map((input, index) => (
        <div key={index} className="flex gap-3 items-center">
          <div className="w-full space-y-1">
            <p className="text-xs">Label</p>
            <input
              key={index}
              type="text"
              value={input.label}
              placeholder={"Label"}
              onChange={(e) => handleChange(index, "label", e.target.value)}
              className="w-full bg-[#18181b] border border-[#363638] rounded-lg px-3 py-1 text-sm text-white"
            />
          </div>
          <div className="w-full space-y-1">
            <p className="text-xs">Type</p>
            <InvoiceType
              types={types}
              width="w-full"
              onChange={(e) => handleChange(index, "types", e.value)}
            />
          </div>
          <div className="w-full space-y-1">
            <p className="text-xs">Value</p>
            <input
              type="number"
              value={input.value}
              placeholder="Enter value"
              onChange={(e) => handleChange(index, "value", e.target.value)}
              className="w-full bg-[#18181b] border border-[#363638] rounded-lg px-3 py-1 text-sm text-white"
              min="0"
              max="100"
              step="5"
            />
          </div>
          <div className="bg-red-500 rounded-lg pt-1 px-2 hover:bg-red-400 mt-5">
            <button
              type="button"
              className="cursor-pointer "
              onClick={() => deleteInput(index)}
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={addInput}
        className="w-full text-sm font-semibold p-1 bg-[#1b1b1d] border border-dashed border-[#363638] rounded-lg cursor-pointer"
      >
        Add New Field
      </button>
    </div>
  );
};

{
  /* auth input box */
}

type AuthInputBoxTypes = {
  title: string;
  placeholder: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string | "text";
};
export const AuthInputBox = ({
  title,
  placeholder,
  onChange,
  type,
}: AuthInputBoxTypes) => {
  return (
    <div className="flex flex-col space-y-2">
      <label className="text-sm font-semibold text-white">{title}</label>
      <input
        type={type}
        className="w-full border bg-[#18181b] border-[#363638] rounded-lg px-3 py-1 h-11 text-sm placeholder:text-[#8d8d95] text-white"
        placeholder={placeholder}
        onChange={onChange}
      />
    </div>
  );
};

interface AuthBUtton {
  title: string;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
}
export const AuthButton = ({ title, onClick }: AuthBUtton) => {
  return (
    <div className="flex justify-center items-center ">
      <button
        className="bg-[#8b80f9] w-full rounded-lg p-2 font-medium text-white"
        onClick={onClick}
      >
        {title}
      </button>
    </div>
  );
};

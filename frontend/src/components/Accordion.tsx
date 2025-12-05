import { ChevronDown, ChevronUp } from "lucide-react";

type accordionType = {
  title: string;
  children: any;
  isOpen: boolean;
  onToggle: () => void;
};
const Accordion = ({ title, children, isOpen, onToggle }: accordionType) => {
  return (
    <div className="border-b border-[#27272a] overflow-visible mb-2">
      <button
        type="button"
        onClick={onToggle}
        className={`w-full flex justify-between text-sm py-4 hover:bg-[#18181b]  items-center p-3 font-semibold ${
          isOpen ? "bg-[#18181b] transition text-[#635cff]" : "bg-[#09090b]"
        }`}
      >
        {title}
        <span>
          {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </span>
      </button>

      {isOpen && (
        <div className="p-4 text-white transition-all ">{children}</div>
      )}
    </div>
  );
};

export default Accordion;

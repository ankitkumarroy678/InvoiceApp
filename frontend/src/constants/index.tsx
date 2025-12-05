import { FolderCog, Layers, ReceiptText } from "lucide-react";
type NavLinkItem = {
  label: string;
  icon: React.ElementType; // ✅ means "a React component"
  path: string;
};

type NavbarLinkGroup = {
  title: string;
  links: NavLinkItem[];
};
export const navbarLinks: NavbarLinkGroup[] = [
  {
    title: "Navigation",
    links: [
      {
        label: "Invoices",
        icon: Layers,
        path: "/invoice",
      },
      {
        label: "Manage Assets",
        icon: FolderCog,
        path: "/manage",
      },
    ],
  },
  {
    title: "Create",
    links: [
      {
        label: "Create Invoice",
        icon: ReceiptText,
        path: "/create",
      },
    ],
  },
];

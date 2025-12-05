import { forwardRef } from "react";
import { cn } from "../utils/cn";
import { ReceiptText } from "lucide-react";
import { navbarLinks } from "../constants";
import { NavLink } from "react-router-dom";

interface SidebarProps {
  collapsed: boolean;
}

export const Sidebar = forwardRef<HTMLElement, SidebarProps>(
  ({ collapsed }, ref) => {
    return (
      <aside
        ref={ref}
        className={cn(
          "fixed top-0 left-0 h-full w-60 bg-white dark:bg-[#18181b]  border-slate-300 dark:border-slate-700 flex flex-col overflow-hidden transition-transform duration-300 z-20",
          collapsed && "-translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center gap-x-3 p-3">
          <ReceiptText className="dark:hidden" color="black" />
          <div className="bg-purple-600 rounded-lg p-1">
            <ReceiptText className="dark:block" color="white" />
          </div>
          {!collapsed && (
            <p className="text-lg font-semibold text-slate-900 dark:text-slate-50">
              Invoice
            </p>
          )}
        </div>

        {/* Navigation */}
        <div className="flex flex-col gap-y-4 overflow-y-auto p-3">
          {navbarLinks.map((section) => (
            <nav key={section.title} className="flex flex-col gap-y-2">
              {!collapsed && (
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  {section.title}
                </p>
              )}
              {section.links.map((link) => (
                <NavLink
                  key={link.label}
                  to={link.path}
                  end={link.path === "/create"}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-x-3 h-10 rounded-lg px-2 text-xs font-medium text-slate-500 transition-colors  hover:text-white  dark:hover:bg-[#1c1c20] dark:hover:text-white",
                      isActive
                        ? "bg-[#1c1c20] text-white" // ✅ active style
                        : " hover:text-white dark:hover:bg-[#1c1c20] dark:hover:text-white"
                    )
                  }
                >
                  <link.icon size={18} className="flex-shrink-0" />
                  {!collapsed && <span>{link.label}</span>}
                </NavLink>
              ))}
            </nav>
          ))}
        </div>
      </aside>
    );
  }
);

Sidebar.displayName = "Sidebar";

import { Outlet } from "react-router-dom";
import { Sidebar } from "../layouts/Sidebar";
import { cn } from "../utils/cn";
import { useMediaQuery } from "@uidotdev/usehooks";
import { useRef, useState, useEffect } from "react";
import { ChevronsLeft, ReceiptText } from "lucide-react";

const Layout = () => {
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const [collapsed, setCollapsed] = useState(!isDesktop);
  const sidebarRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setCollapsed(!isDesktop);
  }, [isDesktop]);

  return (
    <div className="relative flex h-screen bg-[#18181b] overflow-hidden">
      {/* Sidebar */}
      <Sidebar ref={sidebarRef} collapsed={collapsed} />

      {/* Mobile overlay */}
      {!isDesktop && !collapsed && (
        <div
          className="fixed inset-0 z-10 bg-black opacity-30"
          onClick={() => setCollapsed(true)}
        />
      )}

      {/* Main content wrapper with margin outside */}
      <div
        className={cn(
          "relative z-20 flex justify-center w-full overflow-hidden transition-all duration-300",
          collapsed ? "md:ml-0" : "md:ml-[230px]"
        )}
      >
        {/* Inner content box with spacing */}
        <div className="flex flex-col my-3 w-full max-w-[calc(100%-1.5rem)] bg-[#09090b] rounded-xl overflow-hidden">
          {/* Collapse button */}
          <div className="flex items-center my-2 border border-b-1 border-b-[#212224] pb-2 flex-shrink-0">
            <button
              className="self-start p-2 rounded hover:bg-gray-700 transition-transform"
              onClick={() => setCollapsed(!collapsed)}
            >
              <ChevronsLeft
                className={cn(
                  "transition-transform duration-300 ",
                  collapsed && "rotate-180"
                )}
                size={20}
                color="white"
              />
            </button>
            <div
              data-orientation="vertical"
              className="bg-border w-px h-4 mx-2 mr-5 bg-[#212224]"
            />
            <div className="flex items-center gap-3 text-lg">
              <div className="bg-[#7477ff] w-fit rounded-lg p-1">
                <ReceiptText color="white" />
              </div>
              <p className="font-serif text-white">Create Invoice</p>
            </div>
          </div>

          {/* Outlet */}
          <div className="flex-1 text-white overflow-hidden">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Layout;

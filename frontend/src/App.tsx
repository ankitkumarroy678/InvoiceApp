import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from "react-router-dom";
import { ThemeProvider } from "./contexts/theme-context"; // All this code is from shadcn Ui
import Layout from "./routes/layout";

import ManageInvoice from "./routes/ManageInvoice";
import Invoice from "./routes/Invoice";
import CreateInvoice from "./routes/CreateInvoice";
import Signin from "./routes/Signin";
import Signup from "./routes/Signup";

function App() {
  const router = createBrowserRouter([
    {
      path: "/signin",
      element: <Signin />,
    },
    {
      path: "/signup",
      element: <Signup />,
    },
    {
      path: "/",
      element: <Layout />,
      children: [
        {
          index: true,
          element: <Navigate to={"create"} replace />,
        },
        {
          path: "create",
          element: <CreateInvoice />,
        },
        {
          path: "manage",
          element: <ManageInvoice />,
        },
        {
          path: "invoice",
          element: <Invoice />,
        },
      ],
    },
  ]);
  return (
    // Theme provider is is just for dark mode
    <ThemeProvider storageKey="theme">
      <RouterProvider router={router}></RouterProvider>
    </ThemeProvider>
  );
}

export default App;

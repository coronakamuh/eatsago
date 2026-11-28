import React from "react";
import ReactDOM from "react-dom/client";
import { Toaster } from "sonner";
import App from "./App";
import { KonfirmasiProvider } from "./components/konfirmasi";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <KonfirmasiProvider>
      <App />
    </KonfirmasiProvider>
    <Toaster
      position="top-center"
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "flex w-full items-start gap-3 rounded-lg border bg-card p-4 font-sans text-sm text-card-foreground shadow-md",
          title: "font-medium",
          description: "text-xs text-muted-foreground",
          success: "border-primary",
          error: "border-destructive",
        },
      }}
    />
  </React.StrictMode>
);

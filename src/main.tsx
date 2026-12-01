import React from "react";
import ReactDOM from "react-dom/client";
import { Toaster } from "sonner";
import App from "./App";
import KunciPin from "./components/KunciPin";
import { KonfirmasiProvider } from "./components/konfirmasi";
import "./index.css";
import { ambilTema, terapkanTema } from "./lib/tema";

terapkanTema(ambilTema(), false);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <KunciPin>
      <KonfirmasiProvider>
        <App />
      </KonfirmasiProvider>
    </KunciPin>
    <Toaster
      position="top-center"
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "flex w-full items-start gap-3 kaca-tebal rounded-xl border p-4 font-sans text-sm text-card-foreground",
          title: "font-medium",
          description: "text-xs text-muted-foreground",
          success: "border-primary",
          error: "border-destructive",
        },
      }}
    />
  </React.StrictMode>
);

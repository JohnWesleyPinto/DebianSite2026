import { useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Agenda from "./pages/Agenda";
import Sponsors from "./pages/Sponsors";
import Organizacao from "./pages/Organizacao";
import Privacidade from "./pages/Privacidade";
import ResetPassword from "./pages/ResetPassword";
import DebPirace from "./pages/DebPirace";
import CookieConsent from "./components/CookieConsent";
import { trpc } from "@/lib/trpc";

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
  }
}

function RedirectToPort3000({ path }: { path: string }) {
  useEffect(() => {
    const checkinUrl = import.meta.env.VITE_CHECKIN_URL || 'http://localhost:3000';
    window.location.href = `${checkinUrl}${path}`;
  }, [path]);

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 flex flex-col items-center justify-center gap-4 text-gray-900 dark:text-slate-100">
      <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
      <p className="text-sm font-semibold tracking-wide animate-pulse">Redirecionando para o Painel Administrativo unificado...</p>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/debpirace"} component={DebPirace} />
      <Route path={"/registration"}>
        <RedirectToPort3000 path="/register" />
      </Route>
      <Route path={"/adminpages"}>
        <RedirectToPort3000 path="/checkin" />
      </Route>
      <Route path={"/agenda"} component={Agenda} />
      <Route path={"/patrocinadores"} component={Sponsors} />
      <Route path={"/organizacao"} component={Organizacao} />
      <Route path={"/privacidade"} component={Privacidade} />
      <Route path="/esqueci-senha">
        <RedirectToPort3000 path="/forgot-password" />
      </Route>
      <Route path="/reset-password">
        <RedirectToPort3000 path="/reset-password" />
      </Route>
      
      {/* Unified Admin Panel and Login Redirections */}
      <Route path="/inscritos">
        <RedirectToPort3000 path="/admin/tickets" />
      </Route>
      <Route path="/credenciamento">
        <RedirectToPort3000 path="/checkin" />
      </Route>
      <Route path="/admin">
        <RedirectToPort3000 path="/checkin" />
      </Route>
      <Route path="/sysadmin">
        <RedirectToPort3000 path="/checkin" />
      </Route>
      <Route path="/login">
        <RedirectToPort3000 path="/login" />
      </Route>
      
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [location] = useLocation();
  const logMutation = trpc.logs.create.useMutation();

  useEffect(() => {
    if (typeof window !== "undefined" && typeof window.gtag === "function") {
      window.gtag("config", "G-FFNLEY3DFN", {
        page_path: location,
      });
    }
  }, [location]);

  useEffect(() => {
    const handleGlobalError = (event: ErrorEvent) => {
      logMutation.mutate({
        level: "error",
        message: event.message || "Erro no cliente não especificado",
        stack: event.error?.stack || "",
        context: JSON.stringify({
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno,
          url: window.location.href,
        }),
      });
    };

    const handlePromiseRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      logMutation.mutate({
        level: "error",
        message: reason instanceof Error ? reason.message : String(reason),
        stack: reason instanceof Error ? reason.stack || "" : "",
        context: JSON.stringify({
          type: "unhandled_promise_rejection",
          url: window.location.href,
        }),
      });
    };

    window.addEventListener("error", handleGlobalError);
    window.addEventListener("unhandledrejection", handlePromiseRejection);

    return () => {
      window.removeEventListener("error", handleGlobalError);
      window.removeEventListener("unhandledrejection", handlePromiseRejection);
    };
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light" switchable={false}>
        <TooltipProvider>
          <Toaster />
          <Router />
          <CookieConsent />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

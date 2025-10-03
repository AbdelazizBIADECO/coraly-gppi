import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/hooks/use-theme";
import { SessionProvider } from "@/contexts/SessionContext";
import { useSession } from "@/hooks/useSession";
import AppLayout from "@/components/layout/app-layout";
import Overview from "@/pages/overview";
import Explorer from "@/pages/explorer";
import Portfolios from "@/pages/portfolios";
import CompareStudio from "@/pages/compare-studio";
import Benchmarks from "@/pages/benchmarks";
import Alerts from "@/pages/alerts";
import Settings from "@/pages/settings";
import LQI from "@/pages/lqi";
import MEI from "@/pages/mei";
import DSHI from "@/pages/dshi";
import PFOS from "@/pages/pfos";
import MarketplaceProfile from "@/pages/marketplace-profile";
import Hub from "@/pages/hub";
import InvestorRisk from "@/pages/investor-risk";
import PortalNews from "@/pages/portal-news";
import GlobalNews from "@/pages/global-news";
import PlanTester from "@/pages/plan-tester";
import ExecutiveScorecard from "@/pages/executive-scorecard";
import AuthPage from "@/pages/auth";
import Profile from "@/pages/profile";
import CheckoutSuccess from "@/pages/CheckoutSuccess";
import CheckoutCancel from "@/pages/CheckoutCancel";
import NotFound from "@/pages/not-found";
import { useEffect } from "react";

function ProtectedRoutes() {
  const { user, isLoading } = useSession();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !user) {
      setLocation("/auth");
    }
  }, [user, isLoading, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Hub} />
        <Route path="/explorer" component={Explorer} />
        <Route path="/portfolios" component={Portfolios} />
        <Route path="/compare" component={CompareStudio} />
        <Route path="/benchmarks" component={Benchmarks} />
        <Route path="/alerts" component={Alerts} />
        <Route path="/settings" component={Settings} />
        <Route path="/profile" component={Profile} />
        <Route path="/portal/:portalId" component={Overview} />
        <Route path="/portal/:portalId/lqi" component={LQI} />
        <Route path="/portal/:portalId/mei" component={MEI} />
        <Route path="/portal/:portalId/dshi" component={DSHI} />
        <Route path="/portal/:portalId/pfos" component={PFOS} />
        <Route path="/portal/:portalId/profile" component={MarketplaceProfile} />
        <Route path="/explorer/:portalId/news" component={PortalNews} />
        <Route path="/news/global" component={GlobalNews} />
        <Route path="/plan-tester" component={PlanTester} />
        <Route path="/executive-scorecard" component={ExecutiveScorecard} />
        <Route path="/lqi" component={LQI} />
        <Route path="/mei" component={MEI} />
        <Route path="/dshi" component={DSHI} />
        <Route path="/pfos" component={PFOS} />
        <Route path="/marketplace-profile" component={MarketplaceProfile} />
        <Route path="/investor-risk" component={InvestorRisk} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      <Route path="/checkout/success" component={CheckoutSuccess} />
      <Route path="/checkout/cancel" component={CheckoutCancel} />
      <Route component={ProtectedRoutes} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <ThemeProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </ThemeProvider>
      </SessionProvider>
    </QueryClientProvider>
  );
}

export default App;

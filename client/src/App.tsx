import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/hooks/use-theme";
import { SessionProvider } from "@/contexts/SessionContext";
import { AuthProvider } from "@/contexts/AuthContext";
import AppLayout from "@/components/layout/app-layout";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Login from "@/pages/login";
import Register from "@/pages/register";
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
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      {/* Public routes */}
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      
      {/* Protected routes */}
      <Route path="/">
        <ProtectedRoute>
          <AppLayout>
            <Hub />
          </AppLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/explorer">
        <ProtectedRoute>
          <AppLayout>
            <Explorer />
          </AppLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/portfolios">
        <ProtectedRoute>
          <AppLayout>
            <Portfolios />
          </AppLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/compare">
        <ProtectedRoute>
          <AppLayout>
            <CompareStudio />
          </AppLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/benchmarks">
        <ProtectedRoute>
          <AppLayout>
            <Benchmarks />
          </AppLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/alerts">
        <ProtectedRoute>
          <AppLayout>
            <Alerts />
          </AppLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/settings">
        <ProtectedRoute>
          <AppLayout>
            <Settings />
          </AppLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/portal/:portalId">
        <ProtectedRoute>
          <AppLayout>
            <Overview />
          </AppLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/portal/:portalId/lqi">
        <ProtectedRoute>
          <AppLayout>
            <LQI />
          </AppLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/portal/:portalId/mei">
        <ProtectedRoute>
          <AppLayout>
            <MEI />
          </AppLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/portal/:portalId/dshi">
        <ProtectedRoute>
          <AppLayout>
            <DSHI />
          </AppLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/portal/:portalId/pfos">
        <ProtectedRoute>
          <AppLayout>
            <PFOS />
          </AppLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/portal/:portalId/profile">
        <ProtectedRoute>
          <AppLayout>
            <MarketplaceProfile />
          </AppLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/explorer/:portalId/news">
        <ProtectedRoute>
          <AppLayout>
            <PortalNews />
          </AppLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/news/global">
        <ProtectedRoute>
          <AppLayout>
            <GlobalNews />
          </AppLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/plan-tester">
        <ProtectedRoute>
          <AppLayout>
            <PlanTester />
          </AppLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/executive-scorecard">
        <ProtectedRoute>
          <AppLayout>
            <ExecutiveScorecard />
          </AppLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/lqi">
        <ProtectedRoute>
          <AppLayout>
            <LQI />
          </AppLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/mei">
        <ProtectedRoute>
          <AppLayout>
            <MEI />
          </AppLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/dshi">
        <ProtectedRoute>
          <AppLayout>
            <DSHI />
          </AppLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/pfos">
        <ProtectedRoute>
          <AppLayout>
            <PFOS />
          </AppLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/marketplace-profile">
        <ProtectedRoute>
          <AppLayout>
            <MarketplaceProfile />
          </AppLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/investor-risk">
        <ProtectedRoute>
          <AppLayout>
            <InvestorRisk />
          </AppLayout>
        </ProtectedRoute>
      </Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <SessionProvider>
          <ThemeProvider>
            <TooltipProvider>
              <Toaster />
              <Router />
            </TooltipProvider>
          </ThemeProvider>
        </SessionProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;

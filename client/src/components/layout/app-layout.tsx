import { useState, createContext, useContext } from "react";
import Sidebar from "./sidebar";
import Topbar from "./topbar";
import EvidenceDrawer from "@/components/dashboard/evidence-drawer";
import type { Evidence } from "@shared/schema";

interface AppLayoutProps {
  children: React.ReactNode;
}

interface EvidenceContextType {
  openEvidenceDrawer: (evidence: Evidence) => void;
  closeEvidenceDrawer: () => void;
}

interface MobileSidebarContextType {
  isMobileSidebarOpen: boolean;
  setIsMobileSidebarOpen: (open: boolean) => void;
}

const EvidenceContext = createContext<EvidenceContextType | undefined>(undefined);
const MobileSidebarContext = createContext<MobileSidebarContextType | undefined>(undefined);

export const useEvidence = () => {
  const context = useContext(EvidenceContext);
  if (!context) {
    throw new Error("useEvidence must be used within an AppLayout");
  }
  return context;
};

export const useMobileSidebar = () => {
  const context = useContext(MobileSidebarContext);
  if (!context) {
    throw new Error("useMobileSidebar must be used within an AppLayout");
  }
  return context;
};

export default function AppLayout({ children }: AppLayoutProps) {
  const [isEvidenceDrawerOpen, setIsEvidenceDrawerOpen] = useState(false);
  const [selectedEvidence, setSelectedEvidence] = useState<Evidence | null>(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const openEvidenceDrawer = (evidence: Evidence) => {
    setSelectedEvidence(evidence);
    setIsEvidenceDrawerOpen(true);
  };

  const closeEvidenceDrawer = () => {
    setIsEvidenceDrawerOpen(false);
    setSelectedEvidence(null);
  };

  return (
    <EvidenceContext.Provider value={{ openEvidenceDrawer, closeEvidenceDrawer }}>
      <MobileSidebarContext.Provider value={{ isMobileSidebarOpen, setIsMobileSidebarOpen }}>
        <div className="flex h-screen bg-background" data-testid="app-layout">
          {/* Mobile overlay */}
          {isMobileSidebarOpen && (
            <div 
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={() => setIsMobileSidebarOpen(false)}
              data-testid="mobile-sidebar-overlay"
            />
          )}
          
          <Sidebar isMobileOpen={isMobileSidebarOpen} onMobileClose={() => setIsMobileSidebarOpen(false)} />
          
          <div className="flex-1 flex flex-col overflow-hidden">
            <Topbar />
            
            <main className="flex-1 overflow-auto">
              {children}
            </main>
          </div>

          <EvidenceDrawer 
            isOpen={isEvidenceDrawerOpen}
            onClose={closeEvidenceDrawer}
            evidence={selectedEvidence}
          />
        </div>
      </MobileSidebarContext.Provider>
    </EvidenceContext.Provider>
  );
}

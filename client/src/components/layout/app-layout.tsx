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

const EvidenceContext = createContext<EvidenceContextType | undefined>(undefined);

export const useEvidence = () => {
  const context = useContext(EvidenceContext);
  if (!context) {
    throw new Error("useEvidence must be used within an AppLayout");
  }
  return context;
};

export default function AppLayout({ children }: AppLayoutProps) {
  const [isEvidenceDrawerOpen, setIsEvidenceDrawerOpen] = useState(false);
  const [selectedEvidence, setSelectedEvidence] = useState<Evidence | null>(null);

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
      <div className="flex h-screen bg-background" data-testid="app-layout">
        <Sidebar />
        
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
    </EvidenceContext.Provider>
  );
}

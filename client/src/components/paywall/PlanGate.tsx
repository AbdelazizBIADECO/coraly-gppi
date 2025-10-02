import { ReactNode } from "react";
import { useSession } from "@/contexts/SessionContext";
import UpsellModal from "./UpsellModal";
import { useState } from "react";
import type { UserFeatures, PlanKey } from "@shared/schema";

export interface PlanGateProps {
  feature: keyof UserFeatures;
  children: ReactNode;
  fallback?: ReactNode;
  upsellVariant?: 'compare' | 'evidence' | 'news' | 'actioncards' | 'api' | 'exports';
  cohortScope?: UserFeatures['cohortScope'];
  onUpgrade?: (planKey: PlanKey) => void;
}

export default function PlanGate({ 
  feature, 
  children, 
  fallback,
  upsellVariant,
  cohortScope,
  onUpgrade 
}: PlanGateProps) {
  const { user, hasFeature, canAccessCohort } = useSession();
  const [showUpsell, setShowUpsell] = useState(false);
  
  // Check feature access
  const hasRequiredFeature = hasFeature(feature);
  const hasRequiredCohort = cohortScope ? canAccessCohort(cohortScope) : true;
  const hasAccess = hasRequiredFeature && hasRequiredCohort;

  const handleUpgrade = (planKey: string) => {
    onUpgrade?.(planKey as PlanKey);
    setShowUpsell(false);
  };

  if (hasAccess) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  if (upsellVariant) {
    return (
      <>
        <div 
          className="cursor-pointer" 
          onClick={() => setShowUpsell(true)}
          data-testid="trigger-upsell"
        >
          {children}
        </div>
        <UpsellModal
          isOpen={showUpsell}
          onClose={() => setShowUpsell(false)}
          variant={upsellVariant}
          currentPlan={user?.plan}
          onUpgrade={handleUpgrade}
        />
      </>
    );
  }

  return null;
}
import { useSession } from "@/contexts/SessionContext";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { PlanKey, UserFeatures } from "@shared/schema";

export interface TelemetryEvent {
  eventType: string;
  feature: string;
  context: string;
  metadata?: Record<string, any>;
}

export function usePlanGating() {
  const { user, hasFeature, canAccessCohort } = useSession();
  const queryClient = useQueryClient();

  const telemetryMutation = useMutation({
    mutationFn: async (event: TelemetryEvent) => {
      const response = await fetch('/api/telemetry/intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id,
          planKey: user?.plan,
          ...event
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to track telemetry');
      }
      
      return response.json();
    }
  });

  const upgradePlanMutation = useMutation({
    mutationFn: async ({ planKey, features }: { planKey: PlanKey; features?: UserFeatures }) => {
      const response = await fetch(`/api/user/${user?.id}/plan`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planKey, features })
      });
      
      if (!response.ok) {
        throw new Error('Failed to upgrade plan');
      }
      
      return response.json();
    },
    onSuccess: () => {
      // Refresh session data after successful upgrade
      queryClient.invalidateQueries({ queryKey: ['/api/session'] });
    }
  });

  const checkFeatureAccess = (feature: keyof UserFeatures, cohortScope?: UserFeatures['cohortScope']): boolean => {
    const hasRequiredFeature = hasFeature(feature);
    const hasRequiredCohort = cohortScope ? canAccessCohort(cohortScope) : true;
    return hasRequiredFeature && hasRequiredCohort;
  };

  const trackUpsellIntent = (feature: string, context: string, metadata?: Record<string, any>) => {
    telemetryMutation.mutate({
      eventType: 'upsell_shown',
      feature,
      context,
      metadata
    });
  };

  const trackFeatureClick = (feature: string, context: string, metadata?: Record<string, any>) => {
    telemetryMutation.mutate({
      eventType: 'feature_clicked', 
      feature,
      context,
      metadata
    });
  };

  const upgradeUserPlan = (planKey: PlanKey, features?: UserFeatures) => {
    upgradePlanMutation.mutate({ planKey, features });
  };

  return {
    user,
    hasFeature,
    canAccessCohort,
    checkFeatureAccess,
    trackUpsellIntent,
    trackFeatureClick,
    upgradeUserPlan,
    isUpgrading: upgradePlanMutation.isPending
  };
}
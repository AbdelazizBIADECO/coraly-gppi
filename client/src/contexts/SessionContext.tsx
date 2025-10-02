import { createContext, useContext, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { User, UserFeatures, PlanKey } from "@shared/schema";

export interface SessionUser {
  id: string;
  username: string;
  email: string;
  role: string;
  plan: PlanKey;
  seatsUsed: number;
  seatsLimit: number;
  features: UserFeatures;
  subscriptionStatus: string;
}

export interface SessionContextType {
  user: SessionUser | null;
  isLoading: boolean;
  error: Error | null;
  hasFeature: (feature: keyof UserFeatures) => boolean;
  canAccessCohort: (scope: UserFeatures['cohortScope']) => boolean;
  refreshSession: () => void;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export function useSession() {
  const context = useContext(SessionContext);
  if (context === undefined) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
}

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const { data, isLoading, error, refetch } = useQuery<{ user: SessionUser }>({
    queryKey: ['/api/session'],
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false
  });

  const user = data?.user || null;

  const hasFeature = (feature: keyof UserFeatures): boolean => {
    if (!user?.features) return false;
    return user.features[feature] === true;
  };

  const canAccessCohort = (scope: UserFeatures['cohortScope']): boolean => {
    if (!user?.features) return false;
    
    const userScope = user.features.cohortScope;
    
    // Define scope hierarchy
    const scopeHierarchy = {
      'country_only': 1,
      'limited': 2, 
      'country_region': 3,
      'all': 4
    };
    
    return scopeHierarchy[userScope] >= scopeHierarchy[scope];
  };

  const refreshSession = () => {
    refetch();
  };

  return (
    <SessionContext.Provider 
      value={{
        user,
        isLoading,
        error: error as Error | null,
        hasFeature,
        canAccessCohort,
        refreshSession
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}
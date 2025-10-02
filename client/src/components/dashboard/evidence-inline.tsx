import { useState } from "react";
import { Shield, ShieldCheck, ShieldX, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { useEvidence } from "@/components/layout/app-layout";
import type { Evidence } from "@shared/schema";

interface EvidenceInlineProps {
  children: React.ReactNode;
  claimKey: string;
  className?: string;
}

export default function EvidenceInline({ 
  children, 
  claimKey, 
  className 
}: EvidenceInlineProps) {
  const { openEvidenceDrawer } = useEvidence();
  const { data: evidence, isLoading, error } = useQuery<Evidence>({
    queryKey: [`/api/evidence/claim/${claimKey}`],
    enabled: !!claimKey,
    retry: false
  });

  const getVerificationIcon = () => {
    if (isLoading) {
      return <AlertTriangle className="w-3 h-3 text-muted-foreground animate-pulse" />;
    }
    
    if (error || !evidence) {
      return <ShieldX className="w-3 h-3 text-destructive" />;
    }

    switch (evidence.verificationStatus) {
      case 'analyst-verified':
        return <ShieldCheck className="w-3 h-3 text-green-600" />;
      case 'machine-verified':
        return <Shield className="w-3 h-3 text-blue-600" />;
      case 'disputed':
        return <ShieldX className="w-3 h-3 text-red-600" />;
      default: // unverified
        return <AlertTriangle className="w-3 h-3 text-yellow-600" />;
    }
  };

  const getVerificationBadge = () => {
    if (isLoading) {
      return (
        <Badge variant="secondary" className="text-xs">
          Loading...
        </Badge>
      );
    }

    if (error || !evidence) {
      return (
        <Badge variant="destructive" className="text-xs">
          No Evidence
        </Badge>
      );
    }

    const confidenceLevel = Math.round(evidence.confidenceLevel * 100);
    let variant: "default" | "secondary" | "destructive" | "outline" = "default";
    
    if (evidence.verificationStatus === 'disputed') {
      variant = "destructive";
    } else if (evidence.verificationStatus === 'unverified' || confidenceLevel < 50) {
      variant = "outline";
    } else if (evidence.verificationStatus === 'analyst-verified' && confidenceLevel >= 80) {
      variant = "default";
    } else {
      variant = "secondary";
    }

    return (
      <Badge variant={variant} className="text-xs">
        {confidenceLevel}% {evidence.verificationStatus}
      </Badge>
    );
  };

  const getTooltipContent = () => {
    if (isLoading) return "Loading evidence...";
    if (error || !evidence) return "No evidence found for this claim";
    
    return (
      <div className="space-y-2 max-w-sm">
        <div className="font-medium">{evidence.claimText}</div>
        <div className="text-sm text-muted-foreground">{evidence.snippet}</div>
        <div className="text-xs">
          Source: {evidence.sourceType} | Confidence: {Math.round(evidence.confidenceLevel * 100)}%
        </div>
        <div className="text-xs text-muted-foreground">
          Click to view full evidence details
        </div>
      </div>
    );
  };

  const handleClick = () => {
    if (evidence) {
      openEvidenceDrawer(evidence);
    }
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            className={cn(
              "relative inline-flex items-center gap-1 group",
              evidence && "cursor-pointer hover:bg-muted/50 rounded px-1 py-0.5 transition-colors",
              className
            )}
            onClick={handleClick}
            data-testid={`evidence-inline-${claimKey}`}
          >
            <span className="underline decoration-dotted decoration-muted-foreground/50 group-hover:decoration-solid">
              {children}
            </span>
            <span className="flex items-center gap-1">
              {getVerificationIcon()}
              {getVerificationBadge()}
            </span>
          </span>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-sm">
          {getTooltipContent()}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
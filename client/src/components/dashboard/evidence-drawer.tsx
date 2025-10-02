import { X, ExternalLink, Shield, ShieldCheck, ShieldX, AlertTriangle, Calendar, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { Evidence } from "@shared/schema";

interface EvidenceDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  evidence?: Evidence | null;
}

export default function EvidenceDrawer({ 
  isOpen, 
  onClose, 
  evidence
}: EvidenceDrawerProps) {
  
  const getVerificationIcon = () => {
    if (!evidence) return <AlertTriangle className="w-4 h-4 text-muted-foreground" />;
    
    switch (evidence.verificationStatus) {
      case 'analyst-verified':
        return <ShieldCheck className="w-4 h-4 text-green-600" />;
      case 'machine-verified':
        return <Shield className="w-4 h-4 text-blue-600" />;
      case 'disputed':
        return <ShieldX className="w-4 h-4 text-red-600" />;
      default: // unverified
        return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
    }
  };

  const getVerificationBadge = () => {
    if (!evidence) return null;
    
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
        {confidenceLevel}% {evidence.verificationStatus.replace('-', ' ')}
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-40"
          onClick={onClose}
          data-testid="evidence-drawer-backdrop"
        />
      )}
      
      {/* Drawer */}
      <div
        className={cn(
          "fixed right-0 top-0 h-full w-96 bg-card border-l border-border shadow-lg z-50 transition-transform duration-300 ease-in-out",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
        data-testid="evidence-drawer"
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-foreground" data-testid="evidence-drawer-title">
                Evidence Details
              </h3>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={onClose}
                data-testid="evidence-drawer-close"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            {evidence && (
              <div className="flex items-center gap-2">
                {getVerificationIcon()}
                {getVerificationBadge()}
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-auto p-4 space-y-4 custom-scrollbar">
            {!evidence ? (
              <div className="text-center text-muted-foreground py-8">
                <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-muted-foreground/50" />
                <p>No evidence selected</p>
              </div>
            ) : (
              <>
                {/* Claim */}
                <div>
                  <h4 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    Claim
                  </h4>
                  <div className="bg-muted/50 p-3 rounded-lg">
                    <p className="text-sm text-foreground font-medium" data-testid="evidence-claim">
                      {evidence.claimText}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Key: {evidence.claimKey}
                    </p>
                  </div>
                </div>

                <Separator />

                {/* Evidence Snippet */}
                <div>
                  <h4 className="text-sm font-medium text-foreground mb-2">Evidence Snippet</h4>
                  <div className="bg-muted p-3 rounded-lg">
                    <p className="text-sm text-foreground whitespace-pre-wrap" data-testid="evidence-snippet">
                      {evidence.snippet}
                    </p>
                  </div>
                </div>

                <Separator />

                {/* Source Information */}
                <div>
                  <h4 className="text-sm font-medium text-foreground mb-2">Source Information</h4>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {evidence.sourceType}
                      </Badge>
                      <span className="text-sm text-muted-foreground">Source Type</span>
                    </div>
                    
                    <a
                      href={evidence.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-primary hover:underline"
                      data-testid="evidence-source-link"
                    >
                      <ExternalLink className="w-3 h-3" />
                      View Original Source
                    </a>
                  </div>
                </div>

                <Separator />

                {/* Metadata */}
                <div>
                  <h4 className="text-sm font-medium text-foreground mb-2">Metadata</h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Observed:</span>
                      <span data-testid="evidence-date">{formatDate(evidence.dateObserved.toString())}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm">
                      <Shield className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Confidence:</span>
                      <span data-testid="evidence-confidence">
                        {Math.round(evidence.confidenceLevel * 100)}%
                      </span>
                    </div>

                    {evidence.tags && evidence.tags.length > 0 && (
                      <div className="flex items-start gap-2 text-sm">
                        <Tag className="w-4 h-4 text-muted-foreground mt-0.5" />
                        <div className="flex flex-wrap gap-1">
                          {evidence.tags.map((tag, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

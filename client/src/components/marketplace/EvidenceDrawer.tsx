import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CheckCircle, AlertTriangle, Shield, ExternalLink, X } from "lucide-react";
import { EvidenceItem } from "@/types/marketplace";

type EvidenceDrawerProps = {
  open: boolean;
  onClose: () => void;
  items: EvidenceItem[];
  title?: string;
};

export default function EvidenceDrawer({ open, onClose, items, title = "Evidence Details" }: EvidenceDrawerProps) {
  const getConfidenceIcon = (confidence: string) => {
    switch (confidence) {
      case "high":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "medium":
        return <Shield className="w-4 h-4 text-blue-500" />;
      case "low":
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-gray-400" />;
    }
  };

  const getConfidenceBadgeColor = (confidence: string) => {
    switch (confidence) {
      case "high":
        return "bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-300 dark:border-green-800";
      case "medium":
        return "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800";
      case "low":
        return "bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950 dark:text-yellow-300 dark:border-yellow-800";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-950 dark:text-gray-300 dark:border-gray-800";
    }
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-[600px] sm:max-w-[600px]" data-testid="evidence-drawer">
        <SheetHeader className="flex flex-row items-center justify-between">
          <div>
            <SheetTitle>{title}</SheetTitle>
            <SheetDescription>
              {items.length} evidence item{items.length !== 1 ? 's' : ''} found
            </SheetDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} data-testid="button-close">
            <X className="h-4 w-4" />
          </Button>
        </SheetHeader>

        <div className="mt-6">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <AlertTriangle className="w-12 h-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                No Evidence Found
              </h3>
              <p className="text-gray-500 dark:text-gray-400">
                No evidence items are available for this claim.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item, index) => (
                <div
                  key={index}
                  className="border rounded-lg p-4 space-y-3 bg-card dark:bg-card"
                  data-testid={`evidence-item-${index}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      {getConfidenceIcon(item.confidence)}
                      <h4 className="font-medium text-foreground">{item.claim}</h4>
                    </div>
                    <Badge 
                      variant="outline" 
                      className={`text-xs ${getConfidenceBadgeColor(item.confidence)}`}
                    >
                      {item.confidence} confidence
                    </Badge>
                  </div>

                  <blockquote className="border-l-4 border-gray-200 dark:border-gray-700 pl-4 text-sm text-muted-foreground italic">
                    "{item.snippet}"
                  </blockquote>

                  <div className="flex items-center justify-between pt-2">
                    <div className="text-sm text-muted-foreground">
                      Source: {item.source}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 text-xs"
                      onClick={() => window.open(item.source, '_blank', 'noopener,noreferrer')}
                      data-testid={`button-source-${index}`}
                    >
                      <ExternalLink className="w-3 h-3 mr-1" />
                      View Source
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

type UncertaintyBannerProps = { 
  items?: string[]; 
  onOpenVerify?: () => void;
};

export default function UncertaintyBanner({ items = [], onOpenVerify }: UncertaintyBannerProps) {
  if (!items.length) return null;

  return (
    <Alert className="bg-yellow-50 border-yellow-200 dark:bg-yellow-950 dark:border-yellow-800" data-testid="uncertainty-banner">
      <AlertTriangle className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
      <AlertDescription className="flex items-center justify-between">
        <div className="flex-1">
          <span className="font-medium text-yellow-800 dark:text-yellow-200">
            {items.length} item{items.length > 1 ? 's' : ''} need verification
          </span>
          <span className="ml-2 text-yellow-700 dark:text-yellow-300">
            Review and confirm data accuracy to improve compliance score
          </span>
        </div>
        {onOpenVerify && (
          <Button
            variant="outline"
            size="sm"
            onClick={onOpenVerify}
            className="ml-4 bg-yellow-100 border-yellow-300 text-yellow-800 hover:bg-yellow-200 dark:bg-yellow-900 dark:border-yellow-700 dark:text-yellow-200 dark:hover:bg-yellow-800"
            data-testid="button-verify"
          >
            Review Items
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}
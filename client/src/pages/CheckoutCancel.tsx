import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { XCircle } from "lucide-react";

export default function CheckoutCancel() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-50 dark:from-gray-900 dark:to-gray-800 p-4">
      <Card className="max-w-md w-full" data-testid="card-checkout-cancel">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-16 h-16 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center">
            <XCircle className="w-10 h-10 text-red-600 dark:text-red-400" />
          </div>
          <CardTitle className="text-2xl" data-testid="text-cancel-title">Payment Canceled</CardTitle>
          <CardDescription data-testid="text-cancel-description">
            Your payment was canceled. No charges have been made to your account.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground text-center">
            If you encountered any issues or have questions, please contact our support team.
          </p>
          <div className="flex gap-2">
            <Button 
              variant="outline"
              onClick={() => setLocation("/")} 
              className="flex-1"
              data-testid="button-return-dashboard"
            >
              Return to Dashboard
            </Button>
            <Button 
              onClick={() => setLocation("/pricing")} 
              className="flex-1"
              data-testid="button-view-plans"
            >
              View Plans
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

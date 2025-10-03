import { useEffect, useState } from "react";
import { useLocation, useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle } from "lucide-react";

export default function CheckoutSuccess() {
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/checkout/success");
  const searchParams = new URLSearchParams(window.location.search);
  const sessionId = searchParams.get("session_id");
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setLocation("/");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [setLocation]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 p-4">
      <Card className="max-w-md w-full" data-testid="card-checkout-success">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
            <CheckCircle className="w-10 h-10 text-green-600 dark:text-green-400" />
          </div>
          <CardTitle className="text-2xl" data-testid="text-success-title">Payment Successful!</CardTitle>
          <CardDescription data-testid="text-success-description">
            Thank you for upgrading your plan. Your account has been updated with the new features.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {sessionId && (
            <div className="text-sm text-muted-foreground text-center">
              Session ID: <span className="font-mono text-xs">{sessionId}</span>
            </div>
          )}
          <div className="text-center text-sm text-muted-foreground">
            Redirecting to dashboard in {countdown} seconds...
          </div>
          <Button 
            onClick={() => setLocation("/")} 
            className="w-full"
            data-testid="button-go-dashboard"
          >
            Go to Dashboard Now
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

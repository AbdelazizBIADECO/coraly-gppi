import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function UpgradeSuccess() {
  const [, setLocation] = useLocation();
  const [isProcessing, setIsProcessing] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const sessionId = urlParams.get('session_id');
    const planKey = urlParams.get('plan');

    if (!sessionId || !planKey) {
      setError("Invalid payment session");
      setIsProcessing(false);
      return;
    }

    // Here you would verify the payment with Stripe and update the user's plan
    // For now, we'll simulate a successful upgrade
    const processUpgrade = async () => {
      try {
        // In production, verify the session with Stripe backend
        // const response = await apiRequest('POST', '/api/billing/verify-session', { sessionId });
        
        // For demo, just invalidate queries and redirect
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Invalidate user session to refresh plan
        await queryClient.invalidateQueries({ queryKey: ['/api/session'] });
        
        setIsProcessing(false);
      } catch (err) {
        setError("Failed to process upgrade");
        setIsProcessing(false);
      }
    };

    processUpgrade();
  }, []);

  const handleContinue = () => {
    setLocation('/');
  };

  if (isProcessing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-lg text-muted-foreground">Processing your upgrade...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8 max-w-md text-center">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">⚠️</span>
          </div>
          <h1 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">Payment Error</h1>
          <p className="text-muted-foreground mb-6">{error}</p>
          <Button onClick={handleContinue}>Return to Dashboard</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8 max-w-md text-center" data-testid="success-container">
        <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-10 h-10 text-green-600 dark:text-green-400" />
        </div>
        <h1 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white" data-testid="text-success-title">
          Upgrade Successful!
        </h1>
        <p className="text-muted-foreground mb-6">
          Your subscription has been upgraded. You now have access to all premium features.
        </p>
        <Button onClick={handleContinue} className="w-full" data-testid="button-continue">
          Continue to Dashboard
        </Button>
      </div>
    </div>
  );
}

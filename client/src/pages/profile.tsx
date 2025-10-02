import { useSession } from "@/hooks/useSession";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { 
  User, 
  CreditCard, 
  CheckCircle2, 
  XCircle,
  Calendar,
  Sparkles
} from "lucide-react";
import { PLAN_CONFIG } from "@shared/planConfig";
import { useState } from "react";
import UpsellModal from "@/components/paywall/UpsellModal";

export default function Profile() {
  const { user } = useSession();
  const [isUpsellOpen, setIsUpsellOpen] = useState(false);

  if (!user) {
    return null;
  }

  const planConfig = PLAN_CONFIG[user.plan];
  const features = planConfig?.features;

  const handleUpgrade = (planKey: string) => {
    console.log('Upgrade intent - source: profile, from:', user.plan, 'to:', planKey);
    // Future: route to /checkout or /contact-sales
  };

  return (
    <div className="p-4 sm:p-6 md:p-8 max-w-5xl mx-auto">
      <div className="mb-4 sm:mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground" data-testid="text-profile-title">Profile</h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-1">Manage your account and subscription</p>
      </div>

      <div className="grid gap-6">
        {/* Account Information */}
        <Card data-testid="card-account-info">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Account Information
            </CardTitle>
            <CardDescription>Your account details and credentials</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Username</p>
                <p className="text-base font-medium" data-testid="text-username">{user.username}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">User ID</p>
                <p className="text-base font-mono text-xs break-all" data-testid="text-user-id">{user.id}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Subscription Information */}
        <Card data-testid="card-subscription-info">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              Subscription
            </CardTitle>
            <CardDescription>Your current plan and features</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Current Plan</p>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-xl sm:text-2xl font-bold capitalize" data-testid="text-current-plan">
                    {user.plan.replace(/_/g, ' ')}
                  </p>
                  <Badge variant={user.plan === 'free' ? 'secondary' : 'default'} className="capitalize">
                    {user.plan === 'free' ? 'Free' : 'Pro'}
                  </Badge>
                </div>
                {planConfig?.price && (
                  <p className="text-sm text-muted-foreground mt-1" data-testid="text-pricing">
                    {planConfig.price}
                  </p>
                )}
              </div>
              {user.plan !== 'regional_global' && (
                <Button 
                  onClick={() => setIsUpsellOpen(true)}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 w-full sm:w-auto"
                  data-testid="button-upgrade-plan"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Upgrade Plan
                </Button>
              )}
            </div>

            <Separator />

            <div>
              <h3 className="text-sm font-semibold mb-3">Plan Features</h3>
              <div className="grid gap-3">
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-2">
                    {features?.news ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-muted-foreground" />
                    )}
                    <span className="font-medium">News Access</span>
                  </div>
                  <Badge variant={features?.news ? 'default' : 'secondary'} data-testid="badge-news">
                    {features?.news ? 'Enabled' : 'Disabled'}
                  </Badge>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-2">
                    {features?.compare ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-muted-foreground" />
                    )}
                    <span className="font-medium">Competitor Comparison</span>
                  </div>
                  <Badge variant={features?.compare ? 'default' : 'secondary'} data-testid="badge-compare">
                    {features?.maxCompetitors || 0} competitors
                  </Badge>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-2">
                    {features?.evidence ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-muted-foreground" />
                    )}
                    <span className="font-medium">Evidence & Community</span>
                  </div>
                  <Badge variant={features?.evidence ? 'default' : 'secondary'} data-testid="badge-evidence">
                    {features?.evidence ? 'Enabled' : 'Disabled'}
                  </Badge>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-2">
                    {features?.apiEnabled ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-muted-foreground" />
                    )}
                    <span className="font-medium">API Access</span>
                  </div>
                  <Badge variant={features?.apiEnabled ? 'default' : 'secondary'} data-testid="badge-api">
                    {features?.apiEnabled ? 'Enabled' : 'Disabled'}
                  </Badge>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-2">
                    {features?.exportsEnabled ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-muted-foreground" />
                    )}
                    <span className="font-medium">Data Exports</span>
                  </div>
                  <Badge variant={features?.exportsEnabled ? 'default' : 'secondary'} data-testid="badge-exports">
                    {features?.exportsEnabled ? 'Enabled' : 'Disabled'}
                  </Badge>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-muted-foreground" />
                    <span className="font-medium">Refresh Cadence</span>
                  </div>
                  <Badge variant="secondary" className="capitalize" data-testid="badge-refresh">
                    {features?.refreshCadence}
                  </Badge>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Cohort Scope</span>
                  </div>
                  <Badge variant="secondary" className="capitalize" data-testid="badge-cohort">
                    {features?.cohortScope?.replace(/_/g, ' ')}
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <UpsellModal
        isOpen={isUpsellOpen}
        onClose={() => setIsUpsellOpen(false)}
        variant="compare"
        currentPlan={user.plan as any}
        onUpgrade={handleUpgrade}
      />
    </div>
  );
}

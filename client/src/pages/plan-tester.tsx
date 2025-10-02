import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useSession } from "@/contexts/SessionContext";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { 
  UpsellModal, 
  BlurPreviewCard, 
  GreyChipList, 
  NewsPreviewComponent, 
  PlanGate 
} from "@/components/paywall";
import type { PlanKey } from "@shared/schema";
import type { EvidenceChip, NewsPreviewItem } from "@/components/paywall";

const PLAN_OPTIONS: { key: PlanKey; name: string; color: string }[] = [
  { key: 'free', name: 'Free', color: 'bg-gray-100 text-gray-800' },
  { key: 'pro_single', name: 'Pro Single', color: 'bg-blue-100 text-blue-800' },
  { key: 'pro_country', name: 'Pro Country', color: 'bg-purple-100 text-purple-800' },
  { key: 'regional_global', name: 'Regional Global', color: 'bg-green-100 text-green-800' }
];

const mockEvidenceItems: EvidenceChip[] = [
  { id: '1', type: 'screenshot', title: 'Homepage Analysis', confidence: 'high' },
  { id: '2', type: 'report', title: 'SEO Performance Report', confidence: 'medium' },
  { id: '3', type: 'data', title: 'Traffic Analytics', confidence: 'high' }
];

const mockNewsItems: NewsPreviewItem[] = [
  {
    id: '1',
    title: 'New Property Portal Regulation in UAE',
    summary: 'UAE announces new guidelines for property listing platforms...',
    sourceName: 'Gulf News',
    publishedAt: new Date('2024-01-15'),
    topics: ['regulation', 'UAE'],
    isBreaking: true
  },
  {
    id: '2', 
    title: 'Dubizzle Launches New Features',
    summary: 'Leading portal introduces AI-powered search capabilities...',
    sourceName: 'Arabian Business',
    publishedAt: new Date('2024-01-14'),
    topics: ['features', 'AI']
  },
  {
    id: '3',
    title: 'Property Market Trends Q4 2024',
    summary: 'Analysis shows continued growth in Dubai real estate...',
    sourceName: 'Property Week',
    publishedAt: new Date('2024-01-13'),
    topics: ['market', 'trends']
  }
];

export default function PlanTester() {
  const { user, refreshSession } = useSession();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showUpsell, setShowUpsell] = useState(false);

  const switchPlanMutation = useMutation({
    mutationFn: async (planKey: PlanKey) => {
      const response = await fetch(`/api/user/user-1/plan`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planKey })
      });
      
      if (!response.ok) {
        throw new Error('Failed to switch plan');
      }
      
      return response.json();
    },
    onSuccess: (data, planKey) => {
      queryClient.invalidateQueries({ queryKey: ['/api/session'] });
      refreshSession();
      toast({
        title: "Plan Switched Successfully",
        description: `Now testing as ${PLAN_OPTIONS.find(p => p.key === planKey)?.name} user`
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to switch plan",
        variant: "destructive"
      });
    }
  });

  const handlePlanSwitch = (planKey: PlanKey) => {
    switchPlanMutation.mutate(planKey);
  };

  const handleUpgrade = (planKey: string) => {
    console.log('Upgrade requested to:', planKey);
    setShowUpsell(false);
  };

  return (
    <div className="container mx-auto p-6 space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Plan Testing Interface</h1>
        <p className="text-muted-foreground">
          Switch between different subscription tiers to test monetization features
        </p>
      </div>

      {/* Current Plan Status */}
      <Card>
        <CardHeader>
          <CardTitle>Current Plan Status</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <span>Active Plan:</span>
            <Badge className={PLAN_OPTIONS.find(p => p.key === user?.plan)?.color}>
              {PLAN_OPTIONS.find(p => p.key === user?.plan)?.name || 'Unknown'}
            </Badge>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <div className="font-medium">News Access</div>
              <div className={user?.features.news ? 'text-green-600' : 'text-red-600'}>
                {user?.features.news ? 'Enabled' : 'Limited'}
              </div>
            </div>
            <div>
              <div className="font-medium">Compare Access</div>
              <div className={user?.features.compare ? 'text-green-600' : 'text-red-600'}>
                {user?.features.compare ? 'Full' : 'Restricted'}
              </div>
            </div>
            <div>
              <div className="font-medium">Evidence Access</div>
              <div className={user?.features.evidence ? 'text-green-600' : 'text-red-600'}>
                {user?.features.evidence ? 'Full' : 'Locked'}
              </div>
            </div>
            <div>
              <div className="font-medium">Cohort Scope</div>
              <div className="text-blue-600">
                {user?.features.cohortScope}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Plan Switcher */}
      <Card>
        <CardHeader>
          <CardTitle>Switch Plan for Testing</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {PLAN_OPTIONS.map((plan) => (
              <Button
                key={plan.key}
                variant={user?.plan === plan.key ? "default" : "outline"}
                onClick={() => handlePlanSwitch(plan.key)}
                disabled={switchPlanMutation.isPending}
                className="h-auto p-4 flex flex-col gap-2"
                data-testid={`button-switch-${plan.key}`}
              >
                <span className="font-medium">{plan.name}</span>
                {user?.plan === plan.key && (
                  <Badge variant="secondary" className="text-xs">Current</Badge>
                )}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Free Plan Behavior Note */}
      {user?.plan === 'free' && (
        <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-800 dark:text-amber-200">
              <span>⚠️</span> Free Plan ("Executive Snapshot") Behavior
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="space-y-1">
              <p className="font-medium">✅ What Free users CAN access:</p>
              <ul className="list-disc list-inside space-y-1 ml-4 text-muted-foreground">
                <li>Overview page with headline scores (LQI, MEI, DSHI, PFOS, TSQI)</li>
                <li>GPPI score with percentile badge and cohort</li>
                <li>Confidence badges on each sub-score</li>
                <li>Top 3 Strengths / Top 3 Gaps (generic labels)</li>
                <li>3 news headlines (read-only)</li>
                <li>1 visible action card (others blurred)</li>
              </ul>
            </div>
            <div className="space-y-1 mt-3">
              <p className="font-medium">❌ What Free users CANNOT access:</p>
              <ul className="list-disc list-inside space-y-1 ml-4 text-muted-foreground">
                <li>Full index detail pages (LQI, MEI, DSHI, PFOS, TSQI) - clicking opens upsell modal</li>
                <li>Driver breakdowns (freshness, duplication, sentiment themes, etc.)</li>
                <li>Evidence drawer with detailed evidence and sources</li>
                <li>Competitor sub-scores (always blurred/anonymized)</li>
                <li>Compare Studio (only self + 1 blurred peer)</li>
                <li>Exports, API access, alerts</li>
              </ul>
            </div>
            <div className="mt-3 p-3 bg-white dark:bg-gray-900 rounded border">
              <p className="font-medium text-amber-800 dark:text-amber-200">
                🔒 Expected behavior: Navigating to /lqi, /mei, /dshi, or /pfos should show 403 error for Free users. On Overview, clicking sub-score tiles should open an upsell modal instead.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Feature Testing Components */}
      <div className="grid lg:grid-cols-2 gap-8">
        
        {/* News Preview Testing */}
        <Card>
          <CardHeader>
            <CardTitle>News Feature Test</CardTitle>
          </CardHeader>
          <CardContent>
            <PlanGate feature="news" fallback={
              <NewsPreviewComponent 
                newsItems={mockNewsItems}
                maxItems={1}
                onUpgrade={() => setShowUpsell(true)}
              />
            }>
              <div className="space-y-4">
                <Badge className="bg-green-100 text-green-800">Full Access</Badge>
                <NewsPreviewComponent 
                  newsItems={mockNewsItems}
                  maxItems={10}
                  onUpgrade={() => setShowUpsell(true)}
                />
              </div>
            </PlanGate>
          </CardContent>
        </Card>

        {/* Compare Feature Testing */}
        <Card>
          <CardHeader>
            <CardTitle>Compare Feature Test</CardTitle>
          </CardHeader>
          <CardContent>
            <PlanGate feature="compare" fallback={
              <BlurPreviewCard
                competitorName="Property Finder"
                score={87.3}
                trend="up"
                onUpgrade={() => setShowUpsell(true)}
              />
            }>
              <div className="space-y-4">
                <Badge className="bg-green-100 text-green-800">Full Access</Badge>
                <Card className="p-4">
                  <div className="text-center">
                    <h3 className="font-semibold">Property Finder</h3>
                    <div className="text-2xl font-bold text-green-600">87.3</div>
                    <div className="text-sm text-muted-foreground">GPPI Score</div>
                  </div>
                </Card>
              </div>
            </PlanGate>
          </CardContent>
        </Card>

        {/* Evidence Feature Testing */}
        <Card>
          <CardHeader>
            <CardTitle>Evidence Feature Test</CardTitle>
          </CardHeader>
          <CardContent>
            <PlanGate feature="evidence" fallback={
              <GreyChipList
                evidenceItems={mockEvidenceItems}
                onUpgrade={() => setShowUpsell(true)}
              />
            }>
              <div className="space-y-4">
                <Badge className="bg-green-100 text-green-800">Full Access</Badge>
                <div className="space-y-2">
                  {mockEvidenceItems.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 p-2 rounded-lg bg-green-50">
                      <div className="w-8 h-8 bg-green-200 rounded flex items-center justify-center">
                        📊
                      </div>
                      <span className="flex-1">{item.title}</span>
                      <Badge variant="secondary">{item.confidence}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            </PlanGate>
          </CardContent>
        </Card>

        {/* API Access Testing */}
        <Card>
          <CardHeader>
            <CardTitle>API Access Test</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span>API Enabled:</span>
                <Badge className={user?.features.apiEnabled ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                  {user?.features.apiEnabled ? 'Yes' : 'No'}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <span>Exports Enabled:</span>
                <Badge className={user?.features.exportsEnabled ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                  {user?.features.exportsEnabled ? 'Yes' : 'No'}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <span>Max Competitors:</span>
                <Badge variant="outline">{user?.features.maxCompetitors}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Test Upgrade Modal */}
      <Card>
        <CardHeader>
          <CardTitle>Upsell Modal Test</CardTitle>
        </CardHeader>
        <CardContent>
          <Button onClick={() => setShowUpsell(true)} data-testid="button-test-upsell">
            Test Upgrade Modal
          </Button>
        </CardContent>
      </Card>

      <UpsellModal
        isOpen={showUpsell}
        onClose={() => setShowUpsell(false)}
        variant="compare"
        currentPlan={user?.plan}
        onUpgrade={handleUpgrade}
      />
    </div>
  );
}
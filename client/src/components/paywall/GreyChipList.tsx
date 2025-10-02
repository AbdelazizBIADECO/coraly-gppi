import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Lock, FileText, Camera, Globe, BarChart } from "lucide-react";

export interface EvidenceChip {
  id: string;
  type: 'screenshot' | 'report' | 'data' | 'document';
  title: string;
  confidence: 'low' | 'medium' | 'high';
}

export interface GreyChipListProps {
  evidenceItems: EvidenceChip[];
  onUpgrade: () => void;
  className?: string;
}

const CHIP_ICONS = {
  screenshot: Camera,
  report: FileText,
  data: BarChart,
  document: Globe
};

const CONFIDENCE_COLORS = {
  low: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  medium: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200', 
  high: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
};

export default function GreyChipList({ 
  evidenceItems, 
  onUpgrade, 
  className = ""
}: GreyChipListProps) {
  return (
    <div className={`space-y-3 ${className}`} data-testid="list-evidence-greyed">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium">Evidence Sources</h4>
        <Badge variant="outline" className="text-xs">
          <Lock className="w-3 h-3 mr-1" />
          Pro Feature
        </Badge>
      </div>
      
      <div className="space-y-2">
        {evidenceItems.map((item) => {
          const Icon = CHIP_ICONS[item.type];
          const confidenceColor = CONFIDENCE_COLORS[item.confidence];
          
          return (
            <div 
              key={item.id}
              className="flex items-center justify-between p-2 rounded-lg bg-gray-100 dark:bg-gray-800 opacity-60 cursor-not-allowed"
              data-testid={`chip-evidence-${item.id}`}
            >
              <div className="flex items-center gap-2">
                <div className="p-1 rounded bg-gray-200 dark:bg-gray-700">
                  <Icon className="w-3 h-3 text-gray-500" />
                </div>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {item.title}
                </span>
              </div>
              <div className={`px-2 py-1 rounded-full text-xs ${confidenceColor} opacity-70`}>
                {item.confidence}
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded-lg text-center">
        <p className="text-sm text-blue-800 dark:text-blue-200 mb-2">
          <strong>No Black Boxes</strong> - See the data behind every claim
        </p>
        <Button 
          size="sm" 
          onClick={onUpgrade}
          className="text-xs"
          data-testid="button-unlock-evidence"
        >
          Unlock Evidence Bundle
        </Button>
      </div>
    </div>
  );
}
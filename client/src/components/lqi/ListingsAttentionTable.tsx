import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, AlertTriangle } from "lucide-react";

interface ListingsAttentionTableProps {
  sample?: { id: string; url: string; score?: number; issues?: string[] }[];
  onOpenPortal?: () => void;
}

export function ListingsAttentionTable({ sample, onOpenPortal }: ListingsAttentionTableProps) {
  const getScoreColor = (score?: number) => {
    if (!score) return "text-muted-foreground";
    if (score >= 70) return "text-green-600";
    if (score >= 50) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-yellow-500" />
            Listings Requiring Attention
          </div>
          <Button variant="outline" onClick={onOpenPortal} data-testid="open-portal-button">
            <ExternalLink className="w-4 h-4 mr-2" />
            Open Portal Analytics
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {sample && sample.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead data-testid="header-listing-id">Listing ID</TableHead>
                <TableHead data-testid="header-score">Score</TableHead>
                <TableHead data-testid="header-issues">Primary Issues</TableHead>
                <TableHead data-testid="header-actions">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sample.map((listing, index) => (
                <TableRow key={listing.id} data-testid={`listing-row-${index}`}>
                  <TableCell className="font-mono text-sm" data-testid={`listing-id-${index}`}>
                    {listing.id}
                  </TableCell>
                  <TableCell>
                    <span className={`font-medium ${getScoreColor(listing.score)}`} data-testid={`listing-score-${index}`}>
                      {listing.score || 'N/A'}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {listing.issues?.slice(0, 2).map((issue, issueIndex) => (
                        <Badge 
                          key={issueIndex} 
                          variant="outline" 
                          className="text-xs"
                          data-testid={`issue-${index}-${issueIndex}`}
                        >
                          {issue}
                        </Badge>
                      ))}
                      {listing.issues && listing.issues.length > 2 && (
                        <Badge variant="outline" className="text-xs" data-testid={`more-issues-${index}`}>
                          +{listing.issues.length - 2} more
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => window.open(listing.url, '_blank')}
                      data-testid={`view-listing-${index}`}
                    >
                      <ExternalLink className="w-3 h-3 mr-1" />
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="text-center py-8 text-muted-foreground" data-testid="no-listings-message">
            No listings requiring immediate attention.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
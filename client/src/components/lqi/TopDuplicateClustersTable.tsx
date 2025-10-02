import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface TopDuplicateClustersTableProps {
  rows: {
    clusterId: string;
    primaryListing: string;
    duplicates: number;
    match: number;
    source: string;
    action?: "merge" | "review" | "flag";
  }[];
  onAction?: (clusterId: string, action: string) => void;
}

export function TopDuplicateClustersTable({ rows, onAction }: TopDuplicateClustersTableProps) {
  const getActionVariant = (action?: string) => {
    switch (action) {
      case "merge": return "destructive";
      case "review": return "secondary";
      case "flag": return "outline";
      default: return "outline";
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Duplicate Clusters</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead data-testid="header-cluster">Cluster ID</TableHead>
              <TableHead data-testid="header-primary">Primary Listing</TableHead>
              <TableHead data-testid="header-duplicates">Duplicates</TableHead>
              <TableHead data-testid="header-match">Match %</TableHead>
              <TableHead data-testid="header-source">Source</TableHead>
              <TableHead data-testid="header-action">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row, index) => (
              <TableRow key={row.clusterId} data-testid={`cluster-row-${index}`}>
                <TableCell className="font-mono text-xs" data-testid={`cluster-id-${index}`}>
                  {row.clusterId}
                </TableCell>
                <TableCell data-testid={`primary-listing-${index}`}>
                  {row.primaryListing}
                </TableCell>
                <TableCell data-testid={`duplicates-${index}`}>
                  {row.duplicates}
                </TableCell>
                <TableCell data-testid={`match-${index}`}>
                  {(row.match * 100).toFixed(1)}%
                </TableCell>
                <TableCell className="text-xs" data-testid={`source-${index}`}>
                  {row.source}
                </TableCell>
                <TableCell>
                  {row.action ? (
                    <Badge 
                      variant={getActionVariant(row.action)}
                      className="cursor-pointer"
                      onClick={() => onAction?.(row.clusterId, row.action!)}
                      data-testid={`action-badge-${index}`}
                    >
                      {row.action}
                    </Badge>
                  ) : (
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => onAction?.(row.clusterId, "review")}
                      data-testid={`action-button-${index}`}
                    >
                      Review
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
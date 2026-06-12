import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { downloadCsv, type CsvColumn } from "@/lib/exportCsv";

interface Asset {
  id: string;
  user_id: string;
  symbol: string;
  free: number;
  locked: number;
  account_type: "spot" | "margin";
  last_updated: string;
  created_at: string;
}

interface AssetsTableProps {
  assets: Asset[];
  isLoading: boolean;
}

// Column definition shared between the on-screen table and the CSV export so
// both stay in sync when fields change.
const csvColumns: CsvColumn<Asset>[] = [
  { header: "Symbol", accessor: (a) => a.symbol },
  { header: "Type", accessor: (a) => a.account_type },
  { header: "Free", accessor: (a) => a.free },
  { header: "Locked", accessor: (a) => a.locked },
  { header: "Total", accessor: (a) => a.free + a.locked },
  { header: "Last Updated", accessor: (a) => a.last_updated },
];

export const AssetsTable = ({ assets, isLoading }: AssetsTableProps) => {
  if (isLoading) {
    return <div>Loading assets...</div>;
  }

  const handleExport = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    downloadCsv(`assets-${stamp}`, assets, csvColumns);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Holdings</h2>
        <Button
          variant="outline"
          size="sm"
          className="gap-2"
          onClick={handleExport}
          disabled={assets.length === 0}
        >
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
      </div>
      <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Symbol</TableHead>
            <TableHead>Type</TableHead>
            <TableHead className="text-right">Free</TableHead>
            <TableHead className="text-right">Locked</TableHead>
            <TableHead className="text-right">Total</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {assets.map((asset) => (
            <TableRow key={asset.id}>
              <TableCell className="font-medium">{asset.symbol}</TableCell>
              <TableCell>
                <Badge variant={asset.account_type === "spot" ? "default" : "secondary"}>
                  {asset.account_type}
                </Badge>
              </TableCell>
              <TableCell className="text-right">{asset.free.toFixed(8)}</TableCell>
              <TableCell className="text-right">{asset.locked.toFixed(8)}</TableCell>
              <TableCell className="text-right">
                {(asset.free + asset.locked).toFixed(8)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      </div>
    </div>
  );
};
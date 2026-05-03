import { Pill, ShieldAlert, Package, CheckCircle2, AlertCircle, XCircle } from "lucide-react";
import { Link } from "wouter";
import { Card, CardContent, CardFooter, CardHeader } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { useLanguage } from "@/hooks/use-language";
import type { MedicineSearchResult } from "@workspace/api-client-react";

interface MedicineCardProps {
  result: MedicineSearchResult;
}

export function MedicineCard({ result }: MedicineCardProps) {
  const { medicine, totalStock, pharmacyCount } = result;
  const { t } = useLanguage();

  let stockBadge;
  if (totalStock === 0) {
    stockBadge = (
      <Badge variant="destructive" className="flex items-center gap-1">
        <XCircle className="h-3 w-3" />
        {t.outOfStock}
      </Badge>
    );
  } else if (totalStock <= 20) {
    stockBadge = (
      <Badge variant="outline" className="text-amber-600 border-amber-600/30 bg-amber-50 dark:bg-amber-950/20 flex items-center gap-1">
        <AlertCircle className="h-3 w-3" />
        {t.lowStock} ({totalStock})
      </Badge>
    );
  } else {
    stockBadge = (
      <Badge variant="outline" className="text-emerald-600 border-emerald-600/30 bg-emerald-50 dark:bg-emerald-950/20 flex items-center gap-1">
        <CheckCircle2 className="h-3 w-3" />
        {t.inStock} ({totalStock})
      </Badge>
    );
  }

  return (
    <Card className="hover-elevate transition-shadow flex flex-col" data-testid={`card-medicine-${medicine.id}`}>
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start gap-4">
          <div className="space-y-1">
            <h3 className="font-bold text-xl text-primary leading-tight">
              {medicine.name}
            </h3>
            <p className="text-sm text-muted-foreground">
              {medicine.genericName} • {medicine.unit}
            </p>
          </div>
          {medicine.isEmergency && (
            <Badge variant="destructive" className="shrink-0 flex items-center gap-1">
              <ShieldAlert className="h-3 w-3" />
              {t.emergency}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="pb-3 flex-1">
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
          {medicine.description}
        </p>

        <div className="flex flex-wrap gap-2 mt-auto">
          {stockBadge}
          {pharmacyCount > 0 && (
            <Badge variant="secondary" className="flex items-center gap-1 bg-secondary/10 text-secondary-foreground hover:bg-secondary/20">
              <Package className="h-3 w-3" />
              {t.availableIn} {pharmacyCount} {t.pharmacies}
            </Badge>
          )}
        </div>
      </CardContent>
      <CardFooter className="pt-2">
        <Button asChild className="w-full">
          <Link href={`/medicine/${medicine.id}`} data-testid={`link-medicine-${medicine.id}`}>
            {t.checkAvailability}
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

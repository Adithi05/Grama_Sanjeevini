import { Link } from "wouter";
import {
  AlertTriangle,
  Bell,
  Calendar,
  IndianRupee,
  MapPin,
  Phone,
  Tag,
  Pill,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useListExpiringStock } from "@workspace/api-client-react";
import { useLanguage } from "@/hooks/use-language";

export default function Alerts() {
  const { data, isLoading, isError } = useListExpiringStock({ daysAhead: 60 });
  const { t } = useLanguage();

  function urgencyClasses(days: number) {
    if (days <= 14)
      return {
        border: "border-destructive/40",
        bg: "bg-destructive/5",
        label: t.urgencyCritical,
        pill: "bg-destructive text-destructive-foreground",
      };
    if (days <= 30)
      return {
        border: "border-amber-500/40",
        bg: "bg-amber-50 dark:bg-amber-950/20",
        label: t.urgencySoon,
        pill: "bg-amber-500 text-white",
      };
    return {
      border: "border-secondary/40",
      bg: "bg-secondary/5",
      label: t.urgencyUpcoming,
      pill: "bg-secondary text-secondary-foreground",
    };
  }

  return (
    <div className="container mx-auto px-4 py-10 max-w-6xl">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="h-12 w-12 rounded-full bg-amber-500/15 flex items-center justify-center">
            <Bell className="h-6 w-6 text-amber-600" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold font-serif text-primary">
            {t.expiryAlerts}
          </h1>
        </div>
        <p className="text-muted-foreground text-lg max-w-2xl">
          {t.expiryAlertsDesc}
        </p>
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardContent className="p-6 space-y-3">
                <Skeleton className="h-6 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : isError ? (
        <div className="py-12 text-center bg-card border border-destructive/30 rounded-lg text-destructive">
          <AlertTriangle className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium">{t.failedAlerts}</h3>
        </div>
      ) : data && data.length > 0 ? (
        <div className="grid md:grid-cols-2 gap-4">
          {data.map((item) => {
            const u = urgencyClasses(item.daysToExpiry);
            return (
              <Card
                key={item.inventoryId}
                className={`${u.border} ${u.bg} border-2 hover-elevate`}
                data-testid={`alert-card-${item.inventoryId}`}
              >
                <CardContent className="p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-lg font-serif text-foreground">
                        {item.medicine.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {item.medicine.genericName} • {item.medicine.category}
                      </p>
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-bold whitespace-nowrap ${u.pill}`}>
                      {u.label}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">
                        {item.daysToExpiry} {t.daysLeft}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Pill className="h-4 w-4 text-muted-foreground" />
                      <span>{item.stock} {t.units}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <IndianRupee className="h-4 w-4 text-muted-foreground" />
                      <span>₹{item.priceRupees}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Tag className="h-4 w-4 text-muted-foreground" />
                      <span className="text-xs">{t.batch} {item.batchNumber}</span>
                    </div>
                  </div>

                  <div className="rounded-lg bg-card border border-secondary/30 p-3 flex items-center justify-between">
                    <div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wide">
                        {t.suggestedDiscount}
                      </div>
                      <div className="text-2xl font-bold text-secondary">
                        {item.suggestedDiscountPercent}% off
                      </div>
                    </div>
                    <div className="text-right text-sm">
                      <div className="text-muted-foreground line-through">
                        ₹{item.priceRupees}
                      </div>
                      <div className="font-bold text-secondary">
                        ₹{(item.priceRupees * (1 - item.suggestedDiscountPercent / 100)).toFixed(2)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t pt-3">
                    <Link
                      href={`/pharmacy/${item.pharmacy.id}`}
                      className="flex items-center gap-2 text-sm text-primary hover:underline min-w-0"
                    >
                      <MapPin className="h-4 w-4 shrink-0" />
                      <span className="truncate">
                        {item.pharmacy.name}, {item.pharmacy.village}
                      </span>
                    </Link>
                    <Button asChild size="sm" variant="outline">
                      <a href={`tel:${item.pharmacy.phone}`} data-testid={`call-${item.inventoryId}`}>
                        <Phone className="mr-2 h-4 w-4" />
                        {t.call}
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="py-16 text-center bg-card border rounded-lg">
          <Bell className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-30" />
          <h3 className="text-xl font-medium mb-2">{t.noAlerts}</h3>
          <p className="text-muted-foreground max-w-md mx-auto">{t.noAlertsTip}</p>
        </div>
      )}
    </div>
  );
}

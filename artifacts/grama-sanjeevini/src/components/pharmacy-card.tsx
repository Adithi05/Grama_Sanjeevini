import { Link } from "wouter";
import { MapPin, Phone, Clock } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { useLanguage } from "@/hooks/use-language";
import type { Pharmacy } from "@workspace/api-client-react";

interface PharmacyCardProps {
  pharmacy: Pharmacy;
}

export function PharmacyCard({ pharmacy }: PharmacyCardProps) {
  const { t } = useLanguage();
  return (
    <Card className="hover-elevate transition-shadow" data-testid={`card-pharmacy-${pharmacy.id}`}>
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <h3 className="font-bold text-xl text-primary font-serif leading-tight">
              {pharmacy.name}
            </h3>
            <div className="flex items-center text-sm text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 mr-1" />
              <span>{pharmacy.village}, {pharmacy.district}</span>
            </div>
          </div>
          {pharmacy.distanceKm !== undefined && pharmacy.distanceKm !== null && (
            <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 shrink-0">
              {pharmacy.distanceKm.toFixed(1)} {t.kmAway}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="pb-3 text-sm space-y-2">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
          <span>{pharmacy.openHours}</span>
        </div>
        <div className="flex items-center gap-2">
          <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
          <a href={`tel:${pharmacy.phone}`} className="hover:underline hover:text-primary">
            {pharmacy.phone}
          </a>
        </div>
      </CardContent>
      <CardFooter className="pt-2">
        <Button asChild className="w-full" variant="outline">
          <Link href={`/pharmacy/${pharmacy.id}`} data-testid={`link-pharmacy-${pharmacy.id}`}>
            {t.viewInventory}
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

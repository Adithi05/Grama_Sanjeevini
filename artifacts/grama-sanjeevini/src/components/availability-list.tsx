import { useState } from "react";
import { Link } from "wouter";
import { MapPin, Phone, Calendar, IndianRupee, Pill } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import type { PharmacyAvailability } from "@workspace/api-client-react";

interface AvailabilityListProps {
  availabilities: PharmacyAvailability[];
}

export function AvailabilityList({ availabilities }: AvailabilityListProps) {
  if (availabilities.length === 0) {
    return (
      <div className="py-12 text-center text-muted-foreground border rounded-lg bg-card/50 border-dashed">
        <Pill className="h-12 w-12 mx-auto mb-4 opacity-20" />
        <h3 className="text-lg font-medium text-foreground">No pharmacies have this in stock</h3>
        <p className="text-sm mt-1">Try expanding your search or checking back later.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {availabilities.map((av) => {
        const { pharmacy, stock, priceRupees, expiryDate } = av;
        const isLowStock = stock > 0 && stock <= 20;

        return (
          <Card key={av.inventoryId} className="hover-elevate transition-shadow">
            <CardContent className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-between">
                
                <div className="space-y-2 flex-1">
                  <div className="flex items-start justify-between">
                    <Link href={`/pharmacy/${pharmacy.id}`} className="hover:underline">
                      <h4 className="font-bold text-xl text-primary font-serif">{pharmacy.name}</h4>
                    </Link>
                    {pharmacy.distanceKm !== undefined && pharmacy.distanceKm !== null && (
                      <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 shrink-0 ml-2">
                        {pharmacy.distanceKm.toFixed(1)} km
                      </Badge>
                    )}
                  </div>
                  
                  <div className="flex flex-col gap-1.5 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 shrink-0" />
                      <span>{pharmacy.village}, {pharmacy.district}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <IndianRupee className="h-4 w-4 shrink-0" />
                      <span className="font-medium text-foreground text-base">₹{priceRupees}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between gap-4 sm:border-l sm:pl-6">
                  <div className="flex flex-col items-start sm:items-end gap-2">
                    <Badge 
                      variant={stock === 0 ? "destructive" : "outline"} 
                      className={
                        stock > 20 ? "text-emerald-600 border-emerald-600/30 bg-emerald-50 dark:bg-emerald-950/20" : 
                        isLowStock ? "text-amber-600 border-amber-600/30 bg-amber-50 dark:bg-amber-950/20" : 
                        ""
                      }
                    >
                      {stock === 0 ? "Out of Stock" : `${stock} Units Available`}
                    </Badge>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      <span>Exp: {new Date(expiryDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                  
                  <Button asChild size="sm" className="w-full sm:w-auto shrink-0">
                    <a href={`tel:${pharmacy.phone}`}>
                      <Phone className="mr-2 h-4 w-4" />
                      Call Clinic
                    </a>
                  </Button>
                </div>
                
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

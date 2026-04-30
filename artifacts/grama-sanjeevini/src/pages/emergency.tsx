import { useListEmergencyMedicines } from "@workspace/api-client-react";
import { useUserLocation } from "@/hooks/use-user-location";
import { ShieldAlert, AlertTriangle, Phone, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AvailabilityList } from "@/components/availability-list";
import { Card, CardHeader, CardContent } from "@/components/ui/card";

export default function Emergency() {
  const { location } = useUserLocation();

  const { data: results, isLoading, isError } = useListEmergencyMedicines({
    lat: location.lat,
    lng: location.lng
  });

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-destructive/5 pb-16">
      <div className="bg-destructive text-destructive-foreground py-10 px-4 mb-8">
        <div className="container mx-auto max-w-5xl">
          <Button variant="ghost" asChild className="mb-6 -ml-4 text-destructive-foreground hover:text-white hover:bg-destructive-foreground/20">
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Home
            </Link>
          </Button>

          <div className="flex items-center gap-4 mb-4">
            <div className="bg-white/20 p-3 rounded-full">
              <ShieldAlert className="h-10 w-10 text-white" />
            </div>
            <h1 className="text-3xl md:text-5xl font-bold font-serif">Emergency Mode</h1>
          </div>
          <p className="text-destructive-foreground/90 text-lg max-w-2xl">
            Critical life-saving medicines available near {location.village}. In a medical emergency, always call 108 for an ambulance first.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-5xl">
        <div className="bg-amber-100 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 p-4 rounded-lg flex items-start gap-3 mb-8 text-amber-900 dark:text-amber-200">
          <AlertTriangle className="h-6 w-6 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-bold">Medical Emergency Guidelines</h3>
            <p className="text-sm opacity-90 mt-1">These are emergency medicines (Anti-venom, Epinephrine, etc.) that must be administered by a qualified medical professional. Do not attempt self-medication.</p>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="border-destructive/20">
                <CardHeader><Skeleton className="h-8 w-1/3" /></CardHeader>
                <CardContent><Skeleton className="h-32 w-full" /></CardContent>
              </Card>
            ))}
          </div>
        ) : isError ? (
          <div className="py-12 text-center bg-white border border-destructive/30 rounded-lg text-destructive">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium">Failed to load emergency medicines</h3>
            <p>Please try refreshing the page.</p>
          </div>
        ) : results && results.length > 0 ? (
          <div className="space-y-8">
            {results.map((result) => (
              <div key={result.medicine.id} className="bg-card border-2 border-destructive/20 rounded-xl overflow-hidden shadow-sm">
                <div className="bg-destructive/5 px-6 py-4 border-b border-destructive/10 flex justify-between items-center">
                  <div>
                    <h2 className="text-2xl font-bold text-destructive font-serif">{result.medicine.name}</h2>
                    <p className="text-sm text-muted-foreground">{result.medicine.genericName} • {result.medicine.unit}</p>
                  </div>
                  <div className="bg-destructive text-destructive-foreground px-3 py-1 rounded-full text-sm font-bold shadow-sm">
                    {result.totalStock} units nearby
                  </div>
                </div>
                <div className="p-6">
                  <AvailabilityList availabilities={result.availability} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-16 text-center bg-white border rounded-lg">
            <ShieldAlert className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-30" />
            <h3 className="text-xl font-medium mb-2">No emergency medicines found nearby</h3>
            <p className="text-muted-foreground max-w-md mx-auto">
              There is currently no reported stock of emergency medicines within 20km of {location.village}.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

import { useParams } from "wouter";
import { useGetMedicineAvailability } from "@workspace/api-client-react";
import { useUserLocation } from "@/hooks/use-user-location";
import { AvailabilityList } from "@/components/availability-list";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ShieldAlert, Package, ArrowLeft, Pill } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function MedicineDetail() {
  const { id } = useParams<{ id: string }>();
  const { location } = useUserLocation();

  const { data, isLoading, isError } = useGetMedicineAvailability(Number(id), {
    lat: location.lat,
    lng: location.lng
  });

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl space-y-8">
        <Skeleton className="h-8 w-24" />
        <div className="space-y-4">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-24 w-full" />
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-destructive mb-4">Medicine Not Found</h2>
        <p className="text-muted-foreground mb-6">Could not load medicine details.</p>
        <Button asChild>
          <Link href="/"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Home</Link>
        </Button>
      </div>
    );
  }

  const { medicine, availability, totalStock, pharmacyCount } = data;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Button variant="ghost" asChild className="mb-6 -ml-4 text-muted-foreground">
        <Link href="/">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Link>
      </Button>

      <div className="bg-card border rounded-xl p-6 md:p-8 mb-8">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold font-serif text-primary mb-2">
              {medicine.name}
            </h1>
            <p className="text-lg text-muted-foreground mb-4">
              {medicine.genericName} • {medicine.unit} • By {medicine.manufacturer}
            </p>
            
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary">{medicine.category}</Badge>
              {medicine.prescriptionRequired && (
                <Badge variant="outline" className="text-amber-600 border-amber-600/30 bg-amber-50">
                  Prescription Required
                </Badge>
              )}
              {medicine.isEmergency && (
                <Badge variant="destructive" className="flex items-center gap-1">
                  <ShieldAlert className="h-3 w-3" /> Emergency Medicine
                </Badge>
              )}
            </div>
          </div>

          <div className="bg-muted/30 p-4 rounded-lg text-center min-w-[140px] shrink-0 border border-border/50">
            <Package className="h-6 w-6 mx-auto mb-2 text-primary" />
            <div className="text-2xl font-bold text-foreground">{totalStock}</div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Total Units</div>
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-lg mb-2">Description</h3>
          <p className="text-muted-foreground leading-relaxed">{medicine.description}</p>
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold font-serif mb-6 flex items-center gap-2">
          <Pill className="h-6 w-6 text-primary" />
          Availability near {location.village}
          <span className="text-sm font-normal text-muted-foreground ml-2">
            ({pharmacyCount} pharmacies)
          </span>
        </h2>
        
        <AvailabilityList availabilities={availability} />
      </div>
    </div>
  );
}

import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Activity, MapPin, Pill, Building2, AlertTriangle, ShieldAlert } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MedicineSearchBar } from "@/components/medicine-search-bar";
import { PharmacyCard } from "@/components/pharmacy-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useListPharmacies, useGetDashboardSummary } from "@workspace/api-client-react";
import { useUserLocation } from "@/hooks/use-user-location";

export default function Home() {
  const { location } = useUserLocation();
  
  const { data: pharmacies, isLoading: pharmaciesLoading } = useListPharmacies({
    lat: location.lat,
    lng: location.lng,
    radiusKm: 20
  });

  const { data: stats, isLoading: statsLoading } = useGetDashboardSummary();

  return (
    <div className="flex flex-col gap-12 pb-16">
      <section className="bg-primary/5 py-12 md:py-20 border-b border-primary/10">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold font-serif text-primary mb-4">
            Find medicines in your village.
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10">
            Search for life-saving medicines, find nearby pharmacies with stock, and get rural healthcare information instantly.
          </p>
          
          <MedicineSearchBar />
        </div>
      </section>

      <section className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-destructive/10 border-destructive/20 hover-elevate">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="h-12 w-12 rounded-full bg-destructive/20 flex items-center justify-center">
                  <ShieldAlert className="h-6 w-6 text-destructive" />
                </div>
              </div>
              <h3 className="font-bold text-xl mb-2 text-destructive">Emergency</h3>
              <p className="text-sm text-destructive/80 mb-4">Find life-saving medicines and 24/7 clinics nearby instantly.</p>
              <Button variant="destructive" asChild className="w-full">
                <Link href="/emergency">View Emergency List</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Building2 className="h-6 w-6 text-primary" />
                </div>
                {statsLoading ? <Skeleton className="h-8 w-16" /> : (
                  <span className="text-2xl font-bold text-primary">{stats?.totalPharmacies || 0}</span>
                )}
              </div>
              <h3 className="font-bold text-xl mb-2">Network</h3>
              <p className="text-sm text-muted-foreground">Trusted rural pharmacies connected across Karnataka.</p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="h-12 w-12 rounded-full bg-secondary/10 flex items-center justify-center">
                  <Pill className="h-6 w-6 text-secondary" />
                </div>
                {statsLoading ? <Skeleton className="h-8 w-16" /> : (
                  <span className="text-2xl font-bold text-secondary">{stats?.totalStockUnits || 0}</span>
                )}
              </div>
              <h3 className="font-bold text-xl mb-2">Medicines</h3>
              <p className="text-sm text-muted-foreground">Units of medicine tracked in real-time inventory.</p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="h-12 w-12 rounded-full bg-amber-500/10 flex items-center justify-center">
                  <Activity className="h-6 w-6 text-amber-600" />
                </div>
                {statsLoading ? <Skeleton className="h-8 w-16" /> : (
                  <span className="text-2xl font-bold text-amber-600">{stats?.expiringSoonCount || 0}</span>
                )}
              </div>
              <h3 className="font-bold text-xl mb-2">Alerts</h3>
              <p className="text-sm text-muted-foreground">Expiring stock identified for discounts and redistribution.</p>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold font-serif text-primary">
            Pharmacies near {location.village}
          </h2>
          <Button variant="ghost" asChild className="hidden sm:flex">
            <Link href="/search?q=">View all</Link>
          </Button>
        </div>

        {pharmaciesLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardHeader className="space-y-2"><Skeleton className="h-6 w-2/3" /><Skeleton className="h-4 w-1/2" /></CardHeader>
                <CardContent className="space-y-2"><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-2/3" /></CardContent>
              </Card>
            ))}
          </div>
        ) : pharmacies && pharmacies.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pharmacies.slice(0, 6).map((pharmacy) => (
              <PharmacyCard key={pharmacy.id} pharmacy={pharmacy} />
            ))}
          </div>
        ) : (
          <div className="py-12 text-center border rounded-lg bg-muted/20">
            <Building2 className="h-12 w-12 mx-auto text-muted-foreground opacity-50 mb-4" />
            <h3 className="text-lg font-medium text-foreground">No pharmacies found nearby</h3>
            <p className="text-muted-foreground">Try selecting a different village from the location picker.</p>
          </div>
        )}
      </section>
    </div>
  );
}

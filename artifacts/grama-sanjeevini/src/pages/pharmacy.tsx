import { useParams } from "wouter";
import { Link } from "wouter";
import { MapPin, Phone, Clock, User, ArrowLeft, Package, Calendar } from "lucide-react";
import { useGetPharmacy, useGetPharmacyInventory } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function PharmacyDetail() {
  const { id } = useParams<{ id: string }>();
  const pharmacyId = Number(id);

  const { data: pharmacy, isLoading: loadingPharmacy, isError: errorPharmacy } = useGetPharmacy(pharmacyId);
  const { data: inventory, isLoading: loadingInventory } = useGetPharmacyInventory(pharmacyId, {
    query: {
      enabled: !!pharmacyId,
      queryKey: [`/api/pharmacies/${pharmacyId}/inventory`]
    }
  });

  if (loadingPharmacy) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-5xl space-y-8">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-48 w-full" />
        <div className="space-y-4">
          <Skeleton className="h-8 w-1/3" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (errorPharmacy || !pharmacy) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-destructive mb-4">Pharmacy Not Found</h2>
        <p className="text-muted-foreground mb-6">Could not load pharmacy details.</p>
        <Button asChild>
          <Link href="/"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Home</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <Button variant="ghost" asChild className="mb-6 -ml-4 text-muted-foreground">
        <Link href="/">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Link>
      </Button>

      <Card className="mb-10 overflow-hidden border-primary/20 bg-primary/5">
        <CardContent className="p-6 md:p-8">
          <div className="flex flex-col md:flex-row justify-between gap-6">
            <div className="space-y-4">
              <div>
                <h1 className="text-3xl md:text-4xl font-bold font-serif text-primary mb-2">
                  {pharmacy.name}
                </h1>
                <div className="flex items-center text-lg text-muted-foreground">
                  <MapPin className="h-5 w-5 mr-2 shrink-0" />
                  <span>{pharmacy.village}, {pharmacy.district}, {pharmacy.state}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground font-medium">Pharmacist</div>
                    <div className="font-semibold">{pharmacy.pharmacistName}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <Clock className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground font-medium">Hours</div>
                    <div className="font-semibold">{pharmacy.openHours}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-center gap-3 min-w-[200px] shrink-0 border-t md:border-t-0 md:border-l border-primary/10 pt-6 md:pt-0 md:pl-8">
              <Button size="lg" className="w-full text-lg h-14" asChild>
                <a href={`tel:${pharmacy.phone}`}>
                  <Phone className="mr-2 h-5 w-5" /> Call Clinic
                </a>
              </Button>
              <div className="text-center font-mono text-lg font-bold tracking-wide">
                {pharmacy.phone}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-2xl font-bold font-serif mb-6 flex items-center gap-2">
          <Package className="h-6 w-6 text-primary" />
          Current Inventory
        </h2>

        {loadingInventory ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 w-full" />)}
          </div>
        ) : inventory && inventory.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {inventory.map((item) => (
              <Card key={item.id} className="hover-elevate">
                <CardContent className="p-4 flex flex-col h-full">
                  <div className="flex justify-between items-start mb-2 gap-4">
                    <Link href={`/medicine/${item.medicine?.id}`} className="hover:underline font-bold text-lg leading-tight text-primary">
                      {item.medicine?.name}
                    </Link>
                    <div className="font-bold whitespace-nowrap">₹{item.priceRupees}</div>
                  </div>
                  <div className="text-sm text-muted-foreground mb-4">
                    {item.medicine?.unit} • {item.medicine?.category}
                  </div>
                  
                  <div className="mt-auto flex items-center justify-between pt-4 border-t border-border/50">
                    <Badge 
                      variant={item.stock === 0 ? "destructive" : "outline"} 
                      className={item.stock > 20 ? "text-emerald-600 border-emerald-600/30" : item.stock > 0 ? "text-amber-600 border-amber-600/30" : ""}
                    >
                      {item.stock === 0 ? "Out of Stock" : `Stock: ${item.stock}`}
                    </Badge>
                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                      <Calendar className="h-3 w-3" /> Exp: {new Date(item.expiryDate).toLocaleDateString()}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="py-16 text-center border rounded-lg bg-muted/20">
            <Package className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-30" />
            <h3 className="text-xl font-medium mb-2">No inventory listed</h3>
            <p className="text-muted-foreground">This pharmacy hasn't updated their digital inventory yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}

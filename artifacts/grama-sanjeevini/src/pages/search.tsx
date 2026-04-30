import { useSearch } from "wouter";
import { Link } from "wouter";
import { useEffect, useState } from "react";
import { Search as SearchIcon, AlertCircle, ArrowRight } from "lucide-react";
import { useSearchMedicines, useSuggestMedicine } from "@workspace/api-client-react";
import { useUserLocation } from "@/hooks/use-user-location";
import { MedicineSearchBar } from "@/components/medicine-search-bar";
import { MedicineCard } from "@/components/medicine-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export default function Search() {
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  const q = searchParams.get("q") || "";
  
  const { location } = useUserLocation();
  const [suggestion, setSuggestion] = useState<string | null>(null);

  const { data: results, isLoading, isError } = useSearchMedicines({
    q,
    lat: location.lat,
    lng: location.lng,
    radiusKm: 20
  });

  const { mutate: checkSpelling } = useSuggestMedicine();

  useEffect(() => {
    if (q && q.length > 2) {
      checkSpelling(
        { data: { query: q } },
        {
          onSuccess: (data) => {
            if (data.corrected && data.corrected.toLowerCase() !== q.toLowerCase()) {
              setSuggestion(data.corrected);
            } else {
              setSuggestion(null);
            }
          },
          onError: () => setSuggestion(null)
        }
      );
    } else {
      setSuggestion(null);
    }
  }, [q, checkSpelling]);

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="mb-8">
        <MedicineSearchBar initialValue={q} />
      </div>

      {suggestion && (
        <div className="mb-6 p-4 bg-primary/5 border border-primary/20 rounded-lg flex items-center gap-3">
          <AlertCircle className="h-5 w-5 text-primary" />
          <span className="text-muted-foreground">Did you mean:</span>
          <Button variant="link" asChild className="p-0 h-auto font-bold text-primary text-lg">
            <Link href={`/search?q=${encodeURIComponent(suggestion)}`}>
              {suggestion}
            </Link>
          </Button>
        </div>
      )}

      <div className="mb-6">
        <h1 className="text-2xl font-bold font-serif">
          {q ? `Search results for "${q}"` : "Browse Medicines"}
        </h1>
        <p className="text-muted-foreground">
          Showing availability near {location.village}
        </p>
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="border rounded-lg p-6 space-y-4">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="py-12 text-center border rounded-lg bg-destructive/5 text-destructive">
          <AlertCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium">Failed to load results</h3>
          <p>Please try again later.</p>
        </div>
      ) : results && results.length > 0 ? (
        <div className="grid md:grid-cols-2 gap-6">
          {results.map((result) => (
            <MedicineCard key={result.medicine.id} result={result} />
          ))}
        </div>
      ) : (
        <div className="py-16 text-center border rounded-lg bg-muted/20">
          <SearchIcon className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-30" />
          <h3 className="text-xl font-medium mb-2">No medicines found</h3>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            We couldn't find any medicines matching "{q}" in our network. Try checking your spelling or use a different search term.
          </p>
          <Button asChild>
            <Link href="/">
              <ArrowRight className="mr-2 h-4 w-4" /> Go Back Home
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}

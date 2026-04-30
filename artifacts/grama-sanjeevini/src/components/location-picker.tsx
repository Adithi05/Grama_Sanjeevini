import { MapPin } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { useUserLocation, VILLAGES } from "@/hooks/use-user-location";

export function LocationPicker() {
  const { location, setLocation } = useUserLocation();

  const handleLocationChange = (val: string) => {
    const selected = VILLAGES.find(v => v.village === val);
    if (selected) {
      setLocation({ ...location, ...selected });
    }
  };

  return (
    <div className="flex items-center gap-2" data-testid="location-picker">
      <MapPin className="h-4 w-4 text-muted-foreground" />
      <Select value={location.village} onValueChange={handleLocationChange}>
        <SelectTrigger className="w-[180px] h-9 bg-card border-card-border" data-testid="select-location">
          <SelectValue placeholder="Select village" />
        </SelectTrigger>
        <SelectContent>
          {VILLAGES.map((v) => (
            <SelectItem key={v.village} value={v.village} data-testid={`location-option-${v.village}`}>
              {v.village}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

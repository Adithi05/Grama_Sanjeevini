import { useState } from "react";
import { useLocation } from "wouter";
import { Search } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { VoiceSearchButton } from "./voice-search-button";
import { useLanguage } from "@/hooks/use-language";

interface MedicineSearchBarProps {
  initialValue?: string;
}

export function MedicineSearchBar({ initialValue = "" }: MedicineSearchBarProps) {
  const [query, setQuery] = useState(initialValue);
  const [, setLocation] = useLocation();
  const { t } = useLanguage();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setLocation(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleVoiceTranscript = (transcript: string) => {
    setQuery(transcript);
    setLocation(`/search?q=${encodeURIComponent(transcript)}`);
  };

  return (
    <form onSubmit={handleSubmit} className="flex w-full items-center gap-2 max-w-2xl mx-auto">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          type="search"
          placeholder={t.searchPlaceholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-10 h-12 text-lg rounded-full bg-card"
          data-testid="input-search-medicine"
        />
      </div>
      <VoiceSearchButton onTranscript={handleVoiceTranscript} />
      <Button type="submit" size="lg" className="rounded-full px-6" data-testid="btn-search-submit">
        {t.search}
      </Button>
    </form>
  );
}

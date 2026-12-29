import { useRef, useState } from "react";
import { DiscoverSection } from "@/features/discover/DiscoverSection";
import { HeroSection } from "@/features/home/HeroSection";
import { LinksSection } from "@/features/links/LinksSection";
import type {
  MapFocusTarget,
  MapSearchRequest,
} from "@/features/map/mapTypes";
import { WardMapSection } from "@/features/map/WardMapSection";
import { NewsSection } from "@/features/news/NewsSection";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { cn } from "@/utils/cn";
import styles from "./HomePage.module.css";

export function HomePage() {
  useDocumentTitle();
  const requestIdRef = useRef(1);
  const [externalSearch, setExternalSearch] = useState<MapSearchRequest | null>(null);
  const [focusTarget, setFocusTarget] = useState<MapFocusTarget | null>(null);

  const handleSearchMap = (query: string) => {
    setFocusTarget(null);
    setExternalSearch({ query, requestId: requestIdRef.current++ });
  };

  const handleFocusLocation = (target: Omit<MapFocusTarget, "requestId">) => {
    setExternalSearch(null);
    setFocusTarget({ ...target, requestId: requestIdRef.current++ });
  };

  return (
    <>
      <HeroSection onSearchMap={handleSearchMap} />
      <div className={cn("wrap", styles.discoverSection)}>
        <DiscoverSection onFocusLocation={handleFocusLocation} />
      </div>

      <div className={cn("wrap", styles.extras)}>
        <LinksSection />
      </div>

      <div className={cn("wrap", styles.mapSection)}>
        <WardMapSection
          externalSearch={externalSearch}
          focusTarget={focusTarget}
        />
      </div>

      <div className={cn("wrap", styles.newsRow)}>
        <NewsSection />
      </div>
    </>
  );
}

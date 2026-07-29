import { ExternalLink, MapPin, AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { RoadmapItem, Urgency } from "@shared/schema";

const URGENCY_LABEL: Record<Urgency, string> = {
  critical: "Critical",
  high: "High priority",
  medium: "Worth doing",
};

const URGENCY_CLASS: Record<Urgency, string> = {
  critical: "urgency-critical",
  high: "urgency-high",
  medium: "urgency-medium",
};

interface RoadmapResultsProps {
  items?: RoadmapItem[];
  isPending: boolean;
  hasSubmitted: boolean;
}

function RoadmapSkeleton() {
  return (
    <div className="space-y-3" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <Card key={i}>
          <CardContent className="p-5 space-y-3">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function EmptyRoadmap() {
  return (
    <div className="empty-state flex flex-col items-center text-center py-16 px-6 text-muted-foreground">
      <MapPin className="w-10 h-10 mb-4 text-muted-foreground/60" aria-hidden="true" />
      <h3 className="text-base font-medium text-foreground mb-1.5">
        Your roadmap will appear here
      </h3>
      <p className="text-sm max-w-[36ch]">
        Fill in the form and we'll surface the cited, time-sensitive steps that match your
        child's age, state, and diagnosis status — sorted by urgency.
      </p>
    </div>
  );
}

function NoMatches() {
  return (
    <div className="empty-state flex flex-col items-center text-center py-16 px-6 text-muted-foreground">
      <AlertCircle className="w-10 h-10 mb-4 text-muted-foreground/60" aria-hidden="true" />
      <h3 className="text-base font-medium text-foreground mb-1.5">No milestones matched</h3>
      <p className="text-sm max-w-[40ch]">
        We don't have a vetted milestone for that exact combination yet. Try the chat below, or
        contribute this gap on GitHub.
      </p>
    </div>
  );
}

function RoadmapResults({ items, isPending, hasSubmitted }: RoadmapResultsProps) {
  if (isPending) return <RoadmapSkeleton />;
  if (!hasSubmitted) return <EmptyRoadmap />;
  if (!items || items.length === 0) return <NoMatches />;

  return (
    <div className="space-y-3" data-testid="list-roadmap-results">
      {items.map((item) => (
        <Card key={item.id} data-testid={`card-roadmap-${item.id}`}>
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-3 mb-2">
              <h3 className="text-base font-semibold leading-snug" data-testid={`text-title-${item.id}`}>
                {item.title}
              </h3>
              <Badge
                variant="outline"
                className={`${URGENCY_CLASS[item.urgency]} border-transparent shrink-0`}
                data-testid={`badge-urgency-${item.id}`}
              >
                {URGENCY_LABEL[item.urgency]}
              </Badge>
            </div>
            <p className="text-sm text-foreground/90 mb-3">{item.action}</p>
            {item.deadline_note && (
              <p className="text-xs font-medium text-muted-foreground mb-3">
                ⏱ {item.deadline_note}
              </p>
            )}

            {item.related_resources.length > 0 && (
              <div className="mt-3 pt-3 border-t border-border space-y-2">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Related resources
                </p>
                {item.related_resources.map((r) => (
                  <a
                    key={r.id}
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-sm text-primary hover:underline underline-offset-2"
                    data-testid={`link-resource-${r.id}`}
                  >
                    {r.name}
                  </a>
                ))}
              </div>
            )}

            <a
              href={item.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary"
              data-testid={`link-source-${item.id}`}
            >
              Source: {item.source_name}
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default RoadmapResults;

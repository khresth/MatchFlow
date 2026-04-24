import { Star } from "lucide-react";

export type Freelancer = {
  id: string;
  name: string;
  skills: string[];
  hourly_rate: number;
  rating: number;
  experience_years: number;
  availability: string;
};

export type Match = {
  match_score: number;
  match_reason: string;
  freelancer: Freelancer;
};

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1.5">
      <Star className="h-3 w-3 fill-foreground text-foreground" />
      <span className="font-mono text-xs text-muted-foreground tabular-nums">
        {rating.toFixed(1)}
      </span>
    </div>
  );
}

export function MatchCard({ match, index }: { match: Match; index: number }) {
  const { freelancer, match_score, match_reason } = match;
  const rank = index + 1;
  const pct = Math.round(match_score * 100);

  return (
    <article
      className="group animate-fade-in-up relative rounded-xl border border-border bg-card shadow-card p-6 flex flex-col gap-5 hover:border-strong transition-colors"
      style={{ animationDelay: `${index * 70}ms` }}
    >
      {/* Rank chip */}
      <div className="absolute -top-px left-6 flex items-center">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground bg-background px-2 py-0.5 -translate-y-1/2 border-x border-border">
          rank · {String(rank).padStart(2, "0")}
        </span>
      </div>

      <header className="flex items-start justify-between gap-3 pt-1">
        <div className="min-w-0">
          <h3 className="font-display text-2xl leading-tight text-foreground truncate">
            {freelancer.name}
          </h3>
          <div className="mt-1.5 flex items-center gap-3 text-muted-foreground">
            <Stars rating={freelancer.rating} />
            <span className="text-xs">·</span>
            <span className="font-mono text-xs tabular-nums">
              ${freelancer.hourly_rate}<span className="text-muted-foreground/60">/hr</span>
            </span>
          </div>
        </div>
        <span
          className="shrink-0 inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-mono uppercase tracking-[0.14em] bg-muted text-muted-foreground border-border"
        >
          {freelancer.experience_years}y exp
        </span>
      </header>

      <div className="flex flex-wrap gap-1.5">
        {freelancer.skills.map((s) => (
          <span
            key={s}
            className="font-mono text-[10.5px] px-2 py-0.5 rounded-md bg-secondary/60 text-secondary-foreground border border-border"
          >
            {s}
          </span>
        ))}
      </div>

      <div>
        <div className="flex items-baseline justify-between mb-2">
          <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-muted-foreground">
            Confidence
          </span>
          <span className="font-mono text-sm font-medium text-foreground tabular-nums">
            {pct}<span className="text-muted-foreground text-xs">%</span>
          </span>
        </div>
        <div className="h-[3px] w-full rounded-full bg-secondary overflow-hidden">
          <div
            className="h-full bg-foreground/90 transition-all duration-700"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <p className="font-display text-base text-muted-foreground italic leading-snug border-t border-border pt-4">
        "{match_reason}"
      </p>
    </article>
  );
}

export function MatchCardSkeleton({ index }: { index: number }) {
  return (
    <div
      className="rounded-xl border border-border bg-card p-6 flex flex-col gap-5 animate-pulse"
      style={{ animationDelay: `${index * 70}ms` }}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <div className="h-6 w-40 rounded bg-secondary" />
          <div className="h-3 w-24 rounded bg-secondary/70" />
        </div>
        <div className="h-4 w-14 rounded-full bg-secondary" />
      </div>
      <div className="flex gap-1.5">
        <div className="h-4 w-14 rounded bg-secondary/80" />
        <div className="h-4 w-16 rounded bg-secondary/80" />
        <div className="h-4 w-12 rounded bg-secondary/80" />
      </div>
      <div className="h-[3px] w-full rounded-full bg-secondary" />
      <div className="space-y-2 pt-3 border-t border-border">
        <div className="h-3 w-full rounded bg-secondary/80" />
        <div className="h-3 w-2/3 rounded bg-secondary/80" />
      </div>
    </div>
  );
}
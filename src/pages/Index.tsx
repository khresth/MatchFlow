import { useState } from "react";
import { toast } from "sonner";
import { ArrowUpRight, Zap, Ruler, Loader2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MatchCard, MatchCardSkeleton, type Match } from "@/components/MatchCard";

type ApiResponse = {
  matches: Match[];
  cache_hit: boolean;
  strategy: "llm" | "fallback" | string;
};

const API_URL =
  (import.meta.env.VITE_API_URL as string | undefined) ??
  "http://127.0.0.1:8000/match";

const Index = () => {
  const [description, setDescription] = useState("");
  const [skills, setSkills] = useState("");
  const [budget, setBudget] = useState<string>("");
  const [level, setLevel] = useState<string>("Any");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ApiResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setData(null);

    const payload = {
      project_description: description,
      required_skills: skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      budget_per_hour: budget ? Number(budget) : 0,
      preferred_level: level === "Any" ? null : level.toLowerCase(),
    };

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      const json = (await res.json()) as ApiResponse;
      setData(json);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch matches", {
        description:
          err instanceof Error ? err.message : "Please check the API URL and try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const strategy = data?.strategy;
  const isLLM = strategy === "llm";

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Faint grid texture */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 grid-bg" />

      <header className="sticky top-0 z-30 border-b border-border bg-background/70 backdrop-blur-xl">
        <div className="container max-w-6xl flex items-center justify-between h-14">
          <div className="flex items-center gap-2.5">
            <div className="h-6 w-6 rounded-md border border-border-strong bg-secondary grid place-items-center">
              <div className="h-1.5 w-1.5 rounded-full bg-foreground" />
            </div>
            <span className="font-mono-ui text-sm font-medium tracking-tight">
              matcher
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 rounded-full border border-border bg-card/60 px-2.5 py-1">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full rounded-full bg-success opacity-60 animate-ping" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                up
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="container max-w-6xl pt-16 md:pt-24 pb-20">
        <section className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-2.5 py-1 mb-6">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              v0.1 · works most of the time
            </span>
          </div>
          <h1 className="text-balance text-4xl md:text-5xl lg:text-6xl leading-[1.05] tracking-tight font-medium">
            find a dev{" "}
            <span className="font-display italic text-muted-foreground">who actually fits.</span>
          </h1>
          <p className="mt-5 text-base md:text-lg text-muted-foreground max-w-xl leading-relaxed">
            describe what you need. groq llm ranks them, or keyword fallback if it's down.
            tired of upwork's "python dev" = "watched a tutorial once" results.
          </p>
        </section>

        {/* Form */}
        <section className="mt-12 rounded-2xl border border-border bg-card shadow-card overflow-hidden">
          <div className="flex items-center justify-between px-6 h-11 border-b border-border bg-surface">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              New match request
            </span>
            <span className="font-mono text-[10px] text-muted-foreground/60">
              POST /match
            </span>
          </div>

          <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
            <div className="space-y-2">
              <Label htmlFor="desc" className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                01 — Project description
              </Label>
              <Textarea
                id="desc"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Need a Python backend dev to build an AI API with Redis caching"
                className="min-h-28 bg-input border-border resize-none text-base leading-relaxed focus-visible:ring-1 focus-visible:ring-ring"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="skills" className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                02 — Required skills
              </Label>
              <Input
                id="skills"
                required
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="Python, FastAPI, Redis"
                className="bg-input border-border font-mono text-sm focus-visible:ring-1 focus-visible:ring-ring"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="budget" className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  03 — Budget ($/hr)
                </Label>
                <Input
                  id="budget"
                  type="number"
                  min={0}
                  required
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="80"
                  className="bg-input border-border font-mono text-sm tabular-nums focus-visible:ring-1 focus-visible:ring-ring"
                />
              </div>

              <div className="space-y-2">
                <Label className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  04 — Preferred level
                </Label>
                <Select value={level} onValueChange={setLevel}>
                  <SelectTrigger className="bg-input border-border focus:ring-1 focus:ring-ring">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Any">Any</SelectItem>
                    <SelectItem value="Junior">Junior</SelectItem>
                    <SelectItem value="Mid">Mid</SelectItem>
                    <SelectItem value="Senior">Senior</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between gap-4 flex-wrap">
              <p className="font-mono text-[11px] text-muted-foreground/70">
                Press <kbd className="px-1.5 py-0.5 rounded border border-border bg-secondary text-[10px]">⏎</kbd> to submit
              </p>
              <Button
                type="submit"
                disabled={loading}
                className="group bg-primary text-primary-foreground hover:bg-primary/90 font-medium px-5"
                size="lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Matching
                  </>
                ) : (
                  <>
                    Find matches
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </>
                )}
              </Button>
            </div>
          </form>
        </section>

        {/* Results */}
        {(loading || data) && (
          <section className="mt-16 animate-fade-in">
            <div className="flex items-end justify-between mb-6 gap-4 border-b border-border pb-4">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  Results
                </span>
                <h2 className="mt-1 text-2xl md:text-3xl font-medium tracking-tight">
                  Top <span className="font-display italic text-muted-foreground">matches</span>
                </h2>
              </div>
              {data && strategy && (
                <div className="flex items-center gap-2">
                  {data.cache_hit && (
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground border border-border rounded-full px-2 py-1">
                      cached
                    </span>
                  )}
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] ${
                      isLLM
                        ? "bg-info/5 text-info border-info/25"
                        : "bg-accent/5 text-accent border-accent/25"
                    }`}
                  >
                    {isLLM ? <Zap className="h-3 w-3" /> : <Ruler className="h-3 w-3" />}
                    {isLLM ? "LLM" : "Fallback"}
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {loading && [0, 1, 2].map((i) => <MatchCardSkeleton key={i} index={i} />)}
              {!loading &&
                data?.matches?.map((m, i) => (
                  <MatchCard key={`${i}-${m.freelancer.name}`} match={m} index={i} />
                ))}
            </div>

            {!loading && data && data.matches?.length === 0 && (
              <p className="text-center text-muted-foreground py-16 font-display italic text-lg">
                No matches found. Try widening your criteria.
              </p>
            )}
          </section>
        )}
      </main>

      <footer className="border-t border-border">
        <div className="container max-w-6xl py-6 flex items-center justify-between">
          <span className="font-mono text-[11px] text-muted-foreground">
            matcher · {new Date().getFullYear()}
          </span>
        </div>
      </footer>
    </div>
  );
};

export default Index;

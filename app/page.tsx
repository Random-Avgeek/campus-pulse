"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { DEMO_PULSE } from "@/lib/swiggyMcp";
import { MealMode, Pulse } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Utensils, Sparkles, BarChart3, ArrowRight } from "lucide-react";

export default function HomePage() {
  const router = useRouter();
  const [title, setTitle] = useState("Hostel Dinner Pulse");
  const [community, setCommunity] = useState("Hostel Block B · VIT Bhopal");
  const [targetBudget, setTargetBudget] = useState("180");
  const [timeWindow, setTimeWindow] = useState("8:00–9:00 PM");
  const [mode, setMode] = useState<MealMode>("both");

  const loadDemo = () => {
    localStorage.setItem(`pulse_${DEMO_PULSE.id}`, JSON.stringify(DEMO_PULSE));
    router.push(`/pulse/${DEMO_PULSE.id}`);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `pulse-${Date.now().toString(36)}`;
    const newPulse: Pulse = {
      id,
      title,
      community,
      mode,
      targetBudget: Number(targetBudget) || 180,
      timeWindow,
      participants: [],
      status: "open",
    };
    localStorage.setItem(`pulse_${id}`, JSON.stringify(newPulse));
    router.push(`/pulse/${id}`);
  };

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-12">
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Utensils className="h-7 w-7 text-orange-600" />
            <h1 className="text-2xl font-bold tracking-tight">Campus Pulse</h1>
            <Badge variant="secondary">Swiggy MCP Prototype</Badge>
          </div>
          <Link href="/dashboard">
            <Button variant="outline" className="gap-2">
              <BarChart3 className="h-4 w-4" />
              Restaurant Demand Dashboard
            </Button>
          </Link>
        </div>

        <Card className="border-orange-200 bg-orange-50/60">
          <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold text-orange-950">Instant Demo Mode</h2>
              <p className="text-sm text-orange-800">
                Load a pre-seeded Friday Dinner Pulse (6 students, 3 cuisines) to test clustering & Swiggy MCP.
              </p>
            </div>
            <Button onClick={loadDemo} className="bg-orange-600 hover:bg-orange-700 gap-2 shrink-0">
              <Sparkles className="h-4 w-4" />
              Load Demo Pulse
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Create a Campus Food Pulse</CardTitle>
            <CardDescription>
              Aggregate meal intent, budgets, and preferences before ordering or booking on Swiggy.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-sm font-medium">Occasion Name</label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Community / Hostel</label>
                <Input value={community} onChange={(e) => setCommunity(e.target.value)} required />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Target Budget (₹ per person)</label>
                <Input type="number" value={targetBudget} onChange={(e) => setTargetBudget(e.target.value)} required />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Time Window</label>
                <Input value={timeWindow} onChange={(e) => setTimeWindow(e.target.value)} required />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-sm font-medium">Mode</label>
                <div className="flex gap-2">
                  {(["both", "delivery", "dineout"] as MealMode[]).map((m) => (
                    <Button
                      key={m}
                      type="button"
                      variant={mode === m ? "default" : "outline"}
                      onClick={() => setMode(m)}
                      className="capitalize"
                    >
                      {m}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="sm:col-span-2 pt-2">
                <Button type="submit" className="w-full gap-2">
                  Launch Pulse & Get Shareable Link
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { SEED_PULSES } from "@/lib/swiggyMcp";
import { MealMode, Pulse } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Utensils, BarChart3, ArrowRight, Users, MapPin, Clock } from "lucide-react";

const CAMPUSES = [
  "All",
  "VIT Bhopal",
  "MANIT Bhopal",
  "IIT Indore",
  "VIT Vellore",
  "SRM Kattankulathur",
  "Manipal University Jaipur",
  "IIITDM Jabalpur",
  "IIT Delhi",
];

export default function HomePage() {
  const router = useRouter();
  const [selectedCampus, setSelectedCampus] = useState("All");
  const [title, setTitle] = useState("Hostel Dinner Pulse");
  const [community, setCommunity] = useState("VIT Bhopal, Kothri Kalan");
  const [targetBudget, setTargetBudget] = useState("180");
  const [timeWindow, setTimeWindow] = useState("8:00–9:00 PM");
  const [mode, setMode] = useState<MealMode>("both");

  const filteredPulses =
    selectedCampus === "All"
      ? SEED_PULSES
      : SEED_PULSES.filter((pulse) =>
          pulse.community.toLowerCase().includes(selectedCampus.toLowerCase())
        );

  const openSeedPulse = (pulse: Pulse) => {
    if (!localStorage.getItem(`pulse_${pulse.id}`)) {
      localStorage.setItem(`pulse_${pulse.id}`, JSON.stringify(pulse));
    }
    router.push(`/pulse/${pulse.id}`);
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
      <div className="mx-auto max-w-5xl space-y-6">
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

        <Tabs defaultValue="explore" className="space-y-4">
          <TabsList>
            <TabsTrigger value="explore">Active Campus Pulses ({SEED_PULSES.length})</TabsTrigger>
            <TabsTrigger value="create">+ Create New Pulse</TabsTrigger>
          </TabsList>

          <TabsContent value="explore" className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {CAMPUSES.map((campus) => (
                <Button
                  key={campus}
                  size="sm"
                  variant={selectedCampus === campus ? "default" : "outline"}
                  onClick={() => setSelectedCampus(campus)}
                  className={selectedCampus === campus ? "bg-orange-600 hover:bg-orange-700" : "bg-white"}
                >
                  {campus}
                </Button>
              ))}
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredPulses.map((pulse) => (
                <Card key={pulse.id} className="flex flex-col justify-between hover:border-orange-300 transition">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="outline" className="capitalize text-xs">{pulse.mode}</Badge>
                      <span className="text-xs font-medium text-orange-700">₹{pulse.targetBudget} avg</span>
                    </div>
                    <CardTitle className="text-base mt-2">{pulse.title}</CardTitle>
                    <CardDescription className="flex items-center gap-1 text-xs">
                      <MapPin className="h-3.5 w-3.5 shrink-0" /> {pulse.community}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {pulse.participants.length} joined</span>
                      <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {pulse.timeWindow}</span>
                    </div>
                    <Button size="sm" className="w-full gap-1" onClick={() => openSeedPulse(pulse)}>
                      Open Pulse <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="create">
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
                <label className="text-sm font-medium">Campus / Location</label>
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
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
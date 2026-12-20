"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import RestaurantMap from "@/components/RestaurantMap";
import { CUISINE_OPTIONS, SEED_PULSES, search_restaurants, search_restaurants_dineout } from "@/lib/swiggyMcp";
import {
  buildSplitCarts,
  clusterParticipants,
  PreferenceCluster,
  scoreRestaurantForGroup,
} from "@/lib/clustering";
import { DietaryType, MockRestaurant, Participant, Pulse } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Users, IndianRupee, Clock, Copy, CheckCircle2, AlertTriangle, ArrowLeft } from "lucide-react";

function PulseRoomContent() {
  const params = useParams();
  const id = params.id as string;

  const [pulse, setPulse] = useState<Pulse | null>(null);
  const [deliveryOpts, setDeliveryOpts] = useState<MockRestaurant[]>([]);
  const [dineoutOpts, setDineoutOpts] = useState<MockRestaurant[]>([]);
  const [mcpSource, setMcpSource] = useState<"live-mcp" | "simulated-mcp">("simulated-mcp");
  const [copied, setCopied] = useState(false);

  // Join form state
  const [name, setName] = useState("");
  const [hostel, setHostel] = useState("Block B");
  const [cuisine, setCuisine] = useState("North Indian");
  const [dietary, setDietary] = useState<DietaryType>("veg");
  const [budget, setBudget] = useState("180");

  // Organiser Approval Modal
  const [selectedPlan, setSelectedPlan] = useState<{
    restaurant: MockRestaurant;
    mode: "delivery" | "dineout";
  } | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(`pulse_${id}`);
    const seed = SEED_PULSES.find((pulse) => pulse.id === id);
    let nextPulse: Pulse | null = null;
    if (saved) {
      nextPulse = JSON.parse(saved) as Pulse;
    } else if (seed) {
      nextPulse = seed;
    }
    if (nextPulse) {
      queueMicrotask(() => setPulse(nextPulse));
    }
  }, [id]);

  useEffect(() => {
    if (!pulse) return;
    const topCuisine = clusterParticipants(pulse.participants)[0]?.cuisine || "Any";
    search_restaurants(topCuisine, pulse.targetBudget, pulse.community).then((res) => {
      setMcpSource(res.source);
      setDeliveryOpts(res.data);
    });
    search_restaurants_dineout(topCuisine, pulse.community).then((res) =>
      setDineoutOpts(res.data)
    );
  }, [pulse]);

  if (!pulse) {
    return <div className="p-12 text-center text-slate-600">Loading Pulse...</div>;
  }

  const clusters: PreferenceCluster[] = clusterParticipants(pulse.participants);
  const allBudgets = pulse.participants.map((p) => p.budget).sort((a, b) => a - b);
  const medianBudget = allBudgets.length
    ? allBudgets[Math.floor(allBudgets.length / 2)]
    : pulse.targetBudget;

  const rankedDelivery = [...deliveryOpts].sort(
    (a, b) =>
      scoreRestaurantForGroup(b, pulse.participants).score -
      scoreRestaurantForGroup(a, pulse.participants).score
  );
  const rankedDineout = [...dineoutOpts].sort(
    (a, b) =>
      scoreRestaurantForGroup(b, pulse.participants).score -
      scoreRestaurantForGroup(a, pulse.participants).score
  );

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const newParticipant: Participant = {
      id: `p-${Date.now()}`,
      name,
      hostel,
      cuisine,
      dietary,
      budget: Number(budget) || 180,
      timeSlot: pulse.timeWindow,
    };
    const updated = { ...pulse, participants: [...pulse.participants, newParticipant] };
    setPulse(updated);
    localStorage.setItem(`pulse_${id}`, JSON.stringify(updated));
    setName("");
  };

  const confirmOrder = () => {
    const updated: Pulse = { ...pulse, status: "confirmed" };
    setPulse(updated);
    localStorage.setItem(`pulse_${id}`, JSON.stringify(updated));
    setSelectedPlan(null);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-1 text-sm text-slate-600 hover:text-slate-900">
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </Link>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="bg-white">
              {mcpSource === "live-mcp" ? "Live Swiggy MCP" : "Simulated Swiggy MCP"}
            </Badge>
            <Button variant="outline" size="sm" onClick={copyLink} className="gap-1">
              <Copy className="h-3.5 w-3.5" /> {copied ? "Copied!" : "Share Pulse"}
            </Button>
          </div>
        </div>

        {/* Header Summary */}
        <Card>
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <CardTitle className="text-2xl">{pulse.title}</CardTitle>
                {pulse.status === "confirmed" && <Badge className="bg-green-600">Confirmed</Badge>}
              </div>
              <CardDescription className="mt-1">{pulse.community}</CardDescription>
            </div>
            <div className="flex gap-4 text-sm text-slate-700">
              <span className="flex items-center gap-1 font-medium">
                <Users className="h-4 w-4 text-orange-600" /> {pulse.participants.length} joined
              </span>
              <span className="flex items-center gap-1 font-medium">
                <IndianRupee className="h-4 w-4 text-orange-600" /> ₹{medianBudget} median
              </span>
              <span className="flex items-center gap-1 font-medium">
                <Clock className="h-4 w-4 text-orange-600" /> {pulse.timeWindow}
              </span>
            </div>
          </CardHeader>
        </Card>

        <div className="grid gap-6 md:grid-cols-3">
          {/* Join & Submit Preference */}
          <Card className="md:col-span-1">
            <CardHeader>
              <CardTitle className="text-lg">Add Your Preference</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleJoin} className="space-y-3">
                <Input placeholder="Your Name" value={name} onChange={(e) => setName(e.target.value)} required />
                <Input placeholder="Hostel / Group" value={hostel} onChange={(e) => setHostel(e.target.value)} />
                <select
                  className="w-full rounded-md border px-3 py-2 text-sm bg-white"
                  value={cuisine}
                  onChange={(e) => setCuisine(e.target.value)}
                >
                  {CUISINE_OPTIONS.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
                <select
                  className="w-full rounded-md border px-3 py-2 text-sm bg-white"
                  value={dietary}
                  onChange={(e) => setDietary(e.target.value as DietaryType)}
                >
                  <option value="veg">Veg</option>
                  <option value="non-veg">Non-Veg</option>
                  <option value="any">Any</option>
                </select>
                <Input
                  type="number"
                  placeholder="Max Budget (₹)"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                />
                <Button type="submit" className="w-full bg-orange-600 hover:bg-orange-700">
                  Submit Preference
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Preference Clusters */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg">Preference Clusters</CardTitle>
              <CardDescription>
                Deterministic grouping by cuisine, dietary split, and Swiggy ₹1,000 cart cap.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {clusters.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No preferences yet. Add one on the left to see clustering.
                </p>
              ) : (
                clusters.map((c) => (
                  <div key={c.cuisine} className="rounded-lg border bg-white p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{c.cuisine}</span>
                      <Badge>{c.count} students</Badge>
                    </div>
                    <div className="flex flex-wrap gap-3 text-xs text-slate-600">
                      <span>Veg: {c.vegCount} · Non-Veg: {c.nonVegCount}</span>
                      <span>Median Budget: ₹{c.medianBudget}</span>
                      <span>Est. Total: ₹{c.estimatedTotal}</span>
                    </div>
                    {c.exceedsSwiggyCartCap && (
                      <div className="flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 p-2 rounded">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        Exceeds Swiggy Food MCP ₹1,000 cart cap — split into {c.recommendedCarts} carts.
                      </div>
                    )}
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Swiggy MCP Recommendations */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Swiggy-Powered Food Plans</CardTitle>
            <CardDescription>
              Ranked by Group Fairness Score. Compare Delivery (Food MCP) and Dine-out (Dineout MCP).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <RestaurantMap restaurants={deliveryOpts} />
            <Tabs defaultValue="delivery">
              <TabsList className="mb-4">
                <TabsTrigger value="delivery">Delivery (Food MCP)</TabsTrigger>
                <TabsTrigger value="dineout">Dine-Out (Dineout MCP)</TabsTrigger>
              </TabsList>

              <TabsContent value="delivery" className="grid gap-4 sm:grid-cols-3">
                {rankedDelivery.map((r) => {
                  const match = scoreRestaurantForGroup(r, pulse.participants);
                  return (
                    <Card key={r.id}>
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between gap-2">
                          <CardTitle className="text-base">{r.name}</CardTitle>
                          <Badge className="bg-emerald-600 shrink-0">{match.score}% Match</Badge>
                        </div>
                        <CardDescription>
                          {r.cuisine} · ★ {r.rating} · {r.deliveryTime}
                        </CardDescription>
                        <p className="text-xs font-medium text-emerald-700">{match.summary}</p>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <p className="text-sm font-medium">Est. ₹{r.avgCostForOne} / person</p>
                        <ul className="text-xs text-slate-600 space-y-1">
                          {r.menu.slice(0, 2).map((m) => (
                            <li key={m.id}>
                              • {m.name} (₹{m.price})
                            </li>
                          ))}
                        </ul>
                        <Button
                          size="sm"
                          className="w-full"
                          onClick={() => setSelectedPlan({ restaurant: r, mode: "delivery" })}
                        >
                          Review & Approve Order
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </TabsContent>

              <TabsContent value="dineout" className="grid gap-4 sm:grid-cols-3">
                {rankedDineout.map((r) => {
                  const match = scoreRestaurantForGroup(r, pulse.participants);
                  return (
                    <Card key={r.id}>
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between gap-2">
                          <CardTitle className="text-base">{r.name}</CardTitle>
                          <Badge className="bg-emerald-600 shrink-0">{match.score}% Match</Badge>
                        </div>
                        <CardDescription>
                          {r.cuisine} · ★ {r.rating}
                        </CardDescription>
                        <p className="text-xs font-medium text-emerald-700">{match.summary}</p>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <p className="text-sm font-medium">Avg ₹{r.avgCostForOne} / person</p>
                        <div className="flex flex-wrap gap-1">
                          {r.dineoutSlots?.map((slot) => (
                            <Badge key={slot} variant="secondary" className="text-xs">
                              {slot}
                            </Badge>
                          ))}
                        </div>
                        <Button
                          size="sm"
                          className="w-full"
                          onClick={() => setSelectedPlan({ restaurant: r, mode: "dineout" })}
                        >
                          Review & Book Table
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Organiser Human-in-the-Loop Approval Dialog */}
        <Dialog open={!!selectedPlan} onOpenChange={() => setSelectedPlan(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Organiser Approval Required</DialogTitle>
              <DialogDescription>
                Review the final plan before proceeding to Swiggy{" "}
                {selectedPlan?.mode === "delivery" ? "Food MCP" : "Dineout MCP"}.
              </DialogDescription>
            </DialogHeader>
            {selectedPlan &&
              (() => {
                const carts = buildSplitCarts(selectedPlan.restaurant, pulse.participants, 1000);
                const grandTotal = carts.reduce((sum, c) => sum + c.subtotal, 0);
                const perPerson = pulse.participants.length
                  ? Math.round(grandTotal / pulse.participants.length)
                  : selectedPlan.restaurant.avgCostForOne;

                return (
                  <div className="space-y-3 text-sm py-2 max-h-80 overflow-y-auto">
                    <div className="rounded-md bg-slate-50 p-3 space-y-1 border">
                      <p>
                        <strong>Restaurant:</strong> {selectedPlan.restaurant.name}
                      </p>
                      <p>
                        <strong>Group Total:</strong> ₹{grandTotal} (~₹{perPerson} / student across{" "}
                        {pulse.participants.length} students)
                      </p>
                      <p className="text-xs text-slate-600">
                        <strong>MCP Sequence:</strong>{" "}
                        {selectedPlan.mode === "delivery"
                          ? `update_food_cart (${carts.length} cart${carts.length > 1 ? "s" : ""}) → place_food_order`
                          : "get_available_slots → book_table"}
                      </p>
                    </div>

                    {selectedPlan.mode === "delivery" && carts.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Auto-Split Carts (Swiggy ₹1,000 Cap Enforced)
                        </p>
                        {carts.map((cart) => (
                          <div key={cart.cartNumber} className="rounded-md border p-2.5 space-y-1">
                            <div className="flex justify-between font-medium text-xs">
                              <span>Cart #{cart.cartNumber}</span>
                              <Badge variant="secondary">₹{cart.subtotal} / ₹1,000</Badge>
                            </div>
                            <ul className="text-xs text-slate-600 space-y-0.5">
                              {cart.items.map((item, idx) => (
                                <li key={idx} className="flex justify-between">
                                  <span>
                                    {item.participantName}: {item.itemName}
                                  </span>
                                  <span>₹{item.price}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}
            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedPlan(null)}>
                Cancel
              </Button>
              <Button className="bg-green-600 hover:bg-green-700 gap-1" onClick={confirmOrder}>
                <CheckCircle2 className="h-4 w-4" /> Confirm & Proceed
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </main>
  );
}

export default function PulseRoomPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-slate-600">Loading Pulse...</div>}>
      <PulseRoomContent />
    </Suspense>
  );
}
"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { ArrowLeft, ShieldCheck, Users, TrendingUp, Clock } from "lucide-react";

const CUISINE_DEMAND = [
  { cuisine: "North Indian", students: 42 },
  { cuisine: "Pizza & Fast Food", students: 29 },
  { cuisine: "Biryani", students: 24 },
  { cuisine: "South Indian", students: 15 },
];

const BUDGET_BANDS = [
  { band: "₹100–150", students: 28 },
  { band: "₹151–200", students: 54 },
  { band: "₹201–250", students: 20 },
  { band: "₹250+", students: 8 },
];

export default function RestaurantDashboardPage() {
  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-1 text-sm text-slate-600 hover:text-slate-900">
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </Link>
          <Badge variant="outline" className="gap-1 bg-white text-emerald-700 border-emerald-200">
            <ShieldCheck className="h-3.5 w-3.5" /> Anonymised Partner View (Simulated Pilot Data)
          </Badge>
        </div>

        <div>
          <h1 className="text-2xl font-bold tracking-tight">Restaurant Demand Intelligence</h1>
          <p className="text-sm text-slate-600">
            Aggregated campus meal intent around VIT Bhopal · Individual budgets & dietary records are never exposed.
          </p>
        </div>

        {/* KPI Strip */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-1.5"><Users className="h-4 w-4 text-orange-600" /> Active Student Intent</CardDescription>
              <CardTitle className="text-3xl">110</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-slate-500">Across 7 active hostel Pulses today</CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-orange-600" /> Peak Meal Window</CardDescription>
              <CardTitle className="text-3xl">8–9 PM</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-slate-500">68% of dinner intent clusters here</CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-1.5"><TrendingUp className="h-4 w-4 text-orange-600" /> Sweet-Spot Budget</CardDescription>
              <CardTitle className="text-3xl">₹180</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-slate-500">Median spend per student</CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Demand by Cuisine (Students)</CardTitle>
              <CardDescription>Minimum group threshold (5+ students) applied</CardDescription>
            </CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={CUISINE_DEMAND}>
                  <XAxis dataKey="cuisine" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="students" fill="#ea580c" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Student Budget Distribution</CardTitle>
              <CardDescription>Helps partners design combo meals that convert</CardDescription>
            </CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={BUDGET_BANDS}>
                  <XAxis dataKey="band" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="students" fill="#0f172a" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
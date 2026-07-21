import { ShieldCheck, Users, CheckSquare, Server, Download, Activity, Database, Wifi } from "lucide-react";
import { AreaChart, Area, XAxis, ResponsiveContainer, Tooltip, CartesianGrid } from "recharts";
import { FeaturePageHeader } from "@/components/shared/FeaturePageHeader";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { StatCard } from "@/components/dashboard/StatCard";
import { useComingSoon } from "@/store/comingSoonStore";

const GROWTH = [
  { month: "Feb", users: 40 },
  { month: "Mar", users: 68 },
  { month: "Apr", users: 95 },
  { month: "May", users: 130 },
  { month: "Jun", users: 172 },
  { month: "Jul", users: 210 },
];

const SYSTEM = [
  { icon: Server, label: "API uptime", value: "99.98%", accent: "success" as const },
  { icon: Database, label: "DB latency", value: "42ms", accent: "primary" as const },
  { icon: Wifi, label: "Sync queue", value: "0 pending", accent: "secondary" as const },
  { icon: Activity, label: "Error rate", value: "0.02%", accent: "accent" as const },
];

const EXPORTS = ["Users", "Tasks", "Goals", "Classroom sync logs"];

export function AdminPage() {
  const openComingSoon = useComingSoon();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <FeaturePageHeader icon={ShieldCheck} title="Admin Panel" description="System-wide analytics, exports, and monitoring." />
        <Badge variant="secondary">Admin only</Badge>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={Users} label="Total users" value="1,284" accent="primary" hint="+38 this month" />
        <StatCard icon={CheckSquare} label="Tasks created" value="9,842" accent="success" />
        <StatCard icon={Server} label="Uptime (30d)" value="99.98%" accent="secondary" />
        <StatCard icon={Database} label="Classroom syncs today" value="312" accent="accent" />
      </div>

      <Tabs defaultValue="analytics">
        <TabsList>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="export">CSV Export</TabsTrigger>
          <TabsTrigger value="monitoring">System Monitoring</TabsTrigger>
        </TabsList>

        <TabsContent value="analytics">
          <Card>
            <CardHeader>
              <CardTitle>User growth</CardTitle>
              <CardDescription>New accounts per month</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={GROWTH}>
                  <defs>
                    <linearGradient id="adminGrowth" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                  <XAxis dataKey="month" stroke="var(--color-muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 12 }} />
                  <Area type="monotone" dataKey="users" stroke="var(--color-primary)" strokeWidth={2} fill="url(#adminGrowth)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="export">
          <Card>
            <CardHeader>
              <CardTitle>Export data</CardTitle>
              <CardDescription>Download platform data as CSV for offline analysis.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {EXPORTS.map((label) => (
                <div key={label} className="glass flex items-center justify-between rounded-xl p-4">
                  <span className="text-sm font-medium">{label}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openComingSoon("CSV Export", { description: "Bulk exports are still in development.", eta: "Sprint 4" })}
                  >
                    <Download className="h-3.5 w-3.5" /> Export
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monitoring">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SYSTEM.map((s) => (
              <StatCard key={s.label} icon={s.icon} label={s.label} value={s.value} accent={s.accent} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

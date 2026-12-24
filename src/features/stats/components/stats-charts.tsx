"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatWeight } from "@/lib/units";
import type { MonthPoint } from "../compute";
import type { Stats } from "../queries";

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 rounded-lg border bg-card p-3">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-lg font-semibold tabular-nums">{value}</span>
    </div>
  );
}

function BarCard({
  title,
  data,
  color,
  unidade,
}: {
  title: string;
  data: MonthPoint[];
  color: string;
  unidade: string;
}) {
  return (
    <section className="grid gap-2">
      <h2 className="text-sm font-medium text-muted-foreground">{title}</h2>
      {data.length === 0 ? (
        <p className="text-sm text-muted-foreground">Sem dados ainda.</p>
      ) : (
        <div className="h-48 w-full rounded-lg border bg-card p-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
              <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} width={44} />
              <Tooltip
                cursor={{ fill: "var(--muted)" }}
                contentStyle={{
                  background: "var(--popover)",
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                  fontSize: 12,
                }}
                labelStyle={{ color: "var(--foreground)" }}
                formatter={(v) => [`${v} ${unidade}`, ""]}
              />
              <Bar dataKey="value" fill={color} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

export function StatsCharts({ stats }: { stats: Stats }) {
  return (
    <div className="grid gap-6">
      <div className="grid grid-cols-2 gap-3">
        <Tile label="Treinos" value={String(stats.totals.treinos)} />
        <Tile label="Volume total" value={formatWeight(stats.totals.volumeTotal)} />
        <Tile label="Corridas" value={String(stats.totals.corridas)} />
        <Tile label="Distância total" value={`${stats.totals.distanciaTotal} km`} />
      </div>

      <BarCard
        title="Volume de musculação por mês"
        data={stats.strengthByMonth}
        color="var(--chart-1)"
        unidade="kg"
      />
      <BarCard
        title="Distância de corrida por mês"
        data={stats.runningByMonth}
        color="var(--chart-2)"
        unidade="km"
      />
    </div>
  );
}

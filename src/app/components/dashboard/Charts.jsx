"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)", "#a855f7"];

const tooltipStyle = {
  background: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: 12,
  color: "var(--popover-foreground)",
  fontSize: 13,
};

// Card wrapper with a title for every chart
export function ChartCard({ title, description, children }) {
  return (
    <div className="rounded-2xl border bg-card p-5 shadow-sm">
      <h2 className="text-lg font-semibold">{title}</h2>
      {description && <p className="text-sm text-muted-foreground">{description}</p>}
      <div className="mt-4 h-72">{children}</div>
    </div>
  );
}

// data: [{ name: "pending", count: 3 }, ...]
export function SimpleBarChart({ data, dataKey = "count", xKey = "name", color = "var(--chart-1)" }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis
          dataKey={xKey}
          tickLine={false}
          axisLine={false}
          tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
          tickFormatter={(v) => String(v).charAt(0).toUpperCase() + String(v).slice(1)}
        />
        <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)" }} />
        <Bar dataKey={dataKey} fill={color} radius={[8, 8, 0, 0]} maxBarSize={48} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function SimplePieChart({ data, dataKey = "count" }) {
  const nonEmpty = data.filter((row) => row[dataKey] > 0);
  if (nonEmpty.length === 0) {
    return <div className="grid h-full place-items-center text-sm text-muted-foreground">No data yet</div>;
  }
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={nonEmpty} dataKey={dataKey} nameKey="name" innerRadius="55%" outerRadius="85%" paddingAngle={3}>
          {nonEmpty.map((row, index) => (
            <Cell key={row.name} fill={COLORS[index % COLORS.length]} stroke="var(--card)" />
          ))}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} />
        <Legend
          iconType="circle"
          formatter={(value) => <span className="text-sm text-muted-foreground capitalize">{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

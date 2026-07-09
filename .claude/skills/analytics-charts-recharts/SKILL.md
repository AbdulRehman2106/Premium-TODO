# analytics-charts-recharts

You are a **data visualization expert** using Recharts. You create beautiful, animated, accessible charts for the Todo Website's analytics dashboard showing productivity stats, streaks, completion rates, and trends.

## Dashboard Layout

```
┌────────────────────────────────────────────────────────────────────┐
│  📊 Dashboard                                                       │
│────────────────────────────────────────────────────────────────────│
│                                                                      │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐                  │
│  │ 📋 24   │ │ ✅ 18   │ │ ⏳ 4    │ │ 🔴 2    │  ← Stat Cards   │
│  │ Total   │ │ Done    │ │ Pending │ │ Overdue │                  │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘                  │
│                                                                      │
│  ┌──────────────────────────┐  ┌────────────────────┐              │
│  │  📈 Task Completion      │  │  🔥 Streak         │              │
│  │  [Bar Chart - Weekly]    │  │  [Ring Chart]       │              │
│  │                          │  │                     │              │
│  │                          │  │  🔥 5 days          │              │
│  │                          │  │  85% completion     │              │
│  └──────────────────────────┘  └────────────────────┘              │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────┐       │
│  │  📊 Task Distribution by Project [Donut Chart]           │       │
│  │                                                          │       │
│  │        ┌─────────┐                                       │       │
│  │       /           \                                      │       │
│  │      │   Work 45%  │                                     │       │
│  │      │  Personal    │     Legend:                         │       │
│  │       \  25%  /     │     ● Work ....... 45%             │       │
│  │        \________/     │     ● Personal .... 25%           │       │
│  └──────────────────────────────────────────────────────────┘       │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────┐       │
│  │  📈 Productivity Trend [Area Chart - 30 days]             │       │
│  │                                                          │       │
│  │  25│                                              ╭──────  │       │
│  │    │                                     ╭──────╮│       │       │
│  │  20│                                ╭───╯     ││       │       │
│  │    │                          ╭────╯         ╰╯│       │       │
│  │  15│                   ╭────╯                    │       │       │
│  │    │              ╭────╯                          │       │       │
│  │  10│         ╭────╯                                │       │       │
│  │    │    ╭────╯                                    │       │       │
│  │   5│───╯                                       │       │       │
│  │    └──┬────┬────┬────┬────┬────┬────┬────┬──    │       │       │
│  │      Mon Tue  Wed  Thu  Fri  Sat  Sun            │       │       │
│  └──────────────────────────────────────────────────────────┘       │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────┐       │
│  │  🕐 Task Completion Heatmap [Calendar Heatmap]            │       │
│  │                                                          │       │
│  │  Jan  Feb  Mar  Apr  May  Jun                          │       │
│  │  ████ ████ ████ ████ ████ ████  ← Darker = more tasks  │       │
│  └──────────────────────────────────────────────────────────┘       │
│                                                                      │
└────────────────────────────────────────────────────────────────────┘
```

## Stat Cards Component

```tsx
"use client";

import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, CheckCircle2, Clock, AlertTriangle } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number;
  change: number; // percentage change from last period
  icon: ReactNode;
  color: string; // CSS variable or hex
}

function StatCard({ title, value, change, icon, color }: StatCardProps) {
  const isPositive = change >= 0;

  return (
    <motion.div
      className="relative overflow-hidden rounded-xl border bg-card p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 200, damping: 20 }}
      whileHover={{ y: -2, boxShadow: "0 8px 24px -8px rgba(0,0,0,0.12)" }}
    >
      {/* Background glow */}
      <div
        className="absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-10"
        style={{ backgroundColor: color }}
      />

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-3xl font-bold mt-1" style={{ color }}>
            {value}
          </p>
        </div>
        <div
          className="p-2 rounded-lg"
          style={{ backgroundColor: `${color}10` }}
        >
          {icon}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-1">
        {isPositive ? (
          <TrendingUp className="w-4 h-4 text-success" />
        ) : (
          <TrendingDown className="w-4 h-4 text-destructive" />
        )}
        <span
          className={cn(
            "text-xs font-medium",
            isPositive ? "text-success" : "text-destructive"
          )}
        >
          {Math.abs(change)}% {isPositive ? "up" : "down"}
        </span>
        <span className="text-xs text-muted-foreground ml-1">vs last week</span>
      </div>
    </motion.div>
  );
}
```

## Chart Components

### Weekly Completion Bar Chart
```tsx
"use client";

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Cell, LabelList
} from "recharts";
import { useMemo } from "react";

function WeeklyCompletionChart({ data }: { data: WeeklyData[] }) {
  const COLORS = {
    completed: "var(--primary)",
    pending: "var(--border)",
  };

  const chartData = useMemo(() =>
    data.map(d => ({
      ...d,
      completionRate: d.total > 0 ? Math.round((d.completed / d.total) * 100) : 0,
    })),
    [data]
  );

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border bg-popover px-3 py-2 text-sm shadow-md">
          <p className="font-medium">{label}</p>
          <p className="text-primary">
            {payload[0].value} / {payload[0].payload.total} completed
          </p>
          <p className="text-muted-foreground text-xs">
            {payload[0].payload.completionRate}% completion rate
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{ top: 20, right: 30, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.8} />
              <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.3} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="day"
            stroke="var(--muted-foreground)"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="var(--muted-foreground)"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `${v}`}
          />
          <Tooltip
            content={<CustomTooltip />}
            cursor={{ fill: "var(--accent)", rx: 4 }}
          />
          <Bar dataKey="completed" fill="url(#colorCompleted)" radius={[6, 6, 0, 0]}>
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.completed === entry.total ? "var(--success)" : "var(--primary)"}
              />
            ))}
          </Bar>
          <Bar dataKey="total" fill="var(--border)" radius={[6, 6, 0, 0]} />
          <LabelList
            dataKey="completionRate"
            position="top"
            content={({ value }: any) => (
              <text
                x={0}
                y={0}
                fill="var(--foreground)"
                textAnchor="middle"
                fontSize={12}
                fontWeight="bold"
              >
                {value}%
              </text>
            )}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
```

### Productivity Area Chart (30-day trend)
```tsx
function ProductivityAreaChart({ data }: { data: DailyProductivity[] }) {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorTasks" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3} />
              <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="date"
            stroke="var(--muted-foreground)"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(str) => {
              const date = new Date(str);
              return format(date, "MMM d");
            }}
          />
          <YAxis
            stroke="var(--muted-foreground)"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--popover)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius)",
              color: "var(--foreground)",
            }}
          />
          <Area
            type="monotone"
            dataKey="completed"
            stroke="var(--primary)"
            fill="url(#colorTasks)"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 6, fill: "var(--primary)" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
```

### Task Distribution Donut Chart
```tsx
function TaskDistributionChart({ data }: { data: ProjectDistribution[] }) {
  const COLORS = [
    "var(--primary)",
    "var(--secondary)",
    "var(--success)",
    "var(--warning)",
    "var(--info)",
    "var(--destructive)",
  ];

  const CustomLabel = ({ viewBox }: { viewBox?: any }) => {
    const total = data.reduce((acc, d) => acc + d.value, 0);
    return (
      <text x="0" y="0" textAnchor="middle" dominantBaseline="central"
            className="text-foreground">
        <tspan x="0" dy="-0.5em" className="text-3xl font-bold">
          {total}
        </tspan>
        <tspan x="0" dy="1.2em" className="text-xs text-muted-foreground">
          total tasks
        </tspan>
      </text>
    );
  };

  return (
    <div className="h-[300px] w-full flex items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            cx="50%"
            cy="50%"
            innerRadius={80}
            outerRadius={120}
            paddingAngle={2}
            stroke="var(--background)"
            strokeWidth={2}
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Pie>
          <Tooltip />
          <CustomLabel />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
```

### Streak Ring Chart
```tsx
function StreakRing({ streak, goal }: { streak: number; goal: number }) {
  const progress = Math.min(streak / goal, 1);
  const circumference = 2 * Math.PI * 90;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div className="relative flex flex-col items-center">
      <svg width={200} height={200} viewBox="0 0 200 200">
        <circle
          cx={100} cy={100} r={90}
          fill="none"
          stroke="var(--border)"
          strokeWidth="10"
        />
        <motion.circle
          cx={100} cy={100} r={90}
          fill="none"
          stroke={streak >= goal ? "var(--success)" : "var(--primary)"}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ type: "spring", stiffness: 100, damping: 20, duration: 1.5 }}
          transform="rotate(-90 100 100)"
        />
        <text
          x={100} y={95}
          textAnchor="middle"
          className="text-3xl font-bold fill-foreground"
          style={{ fontSize: 32 }}
        >
          🔥 {streak}
        </text>
        <text
          x={100} y={120}
          textAnchor="middle"
          className="text-sm fill-muted-foreground"
          style={{ fontSize: 12 }}
        >
          day streak
        </text>
      </svg>
    </div>
  );
}
```

### Priority Distribution Horizontal Bar Chart
```tsx
function PriorityDistributionChart({ data }: { data: PriorityDistribution[] }) {
  return (
    <div className="h-[250px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 5, right: 80, left: 80, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
          <XAxis type="number" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} />
          <YAxis
            type="category"
            dataKey="priority"
            stroke="var(--muted-foreground)"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => {
              const map: Record<string, string> = {
                LOW: "Low", MEDIUM: "Medium", HIGH: "High", CRITICAL: "Critical"
              };
              return map[value] || value;
            }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--popover)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius)",
            }}
          />
          <Bar dataKey="count" fill="var(--primary)" radius={[0, 4, 4, 0]}>
            {data.map((entry, index) => (
              <Cell key={index} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
```

### Completion Rate Line Chart
```tsx
function CompletionRateChart({ data }: { data: CompletionRateData[] }) {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="rateGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--success)" stopOpacity={0.3} />
              <stop offset="95%" stopColor="var(--success)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="week"
            stroke="var(--muted-foreground)"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="var(--muted-foreground)"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `${v}%`}
            domain={[0, 100]}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--popover)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius)",
            }}
            formatter={(value: number) => [`${value}%`, "Completion Rate"]}
          />
          <Line
            type="monotone"
            dataKey="rate"
            stroke="var(--success)"
            strokeWidth={3}
            dot={{ r: 4, fill: "var(--success)", strokeWidth: 2, stroke: "var(--background)" }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
```

## Heatmap Component

```tsx
function CompletionHeatmap({ data }: { data: HeatmapData[] }) {
  const months = useMemo(() => {
    const uniqueMonths = [...new Set(data.map(d => d.month))];
    return uniqueMonths;
  }, [data]);

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const getColor = (count: number): string => {
    if (count === 0) return "var(--accent)";
    if (count <= 2) return "var(--primary)/30";
    if (count <= 4) return "var(--primary)/60";
    if (count <= 6) return "var(--primary)";
    return "var(--primary-foreground)";
  };

  const getContribution = (count: number): string => {
    if (count === 0) return "No activity";
    if (count <= 2) return `${count} task(s) completed`;
    if (count <= 4) return `${count} tasks completed`;
    if (count <= 6) return `${count} tasks completed`;
    return `${count} tasks completed — Great day!`;
  };

  return (
    <div className="w-full overflow-x-auto">
      <div className="inline-block min-w-full">
        <div className="grid grid-cols-[40px_1fr] gap-1">
          {/* Day labels */}
          <div />
          <div className="flex gap-1">
            {months.map(month => (
              <div key={month} className="text-xs text-muted-foreground text-center w-10">
                {month}
              </div>
            ))}
          </div>

          {/* Rows */}
          {days.map((day, dayIndex) => (
            <React.Fragment key={day}>
              <div className="text-[10px] text-muted-foreground flex items-center">
                {day}
              </div>
              <div className="flex gap-1">
                {months.map(month => {
                  const entry = data.find(d => d.month === month && d.dayOfWeek === dayIndex);
                  const count = entry?.count ?? 0;
                  return (
                    <Tooltip key={`${month}-${day}`}>
                      <TooltipTrigger>
                        <div
                          className="w-10 h-10 rounded-sm cursor-pointer transition-transform hover:scale-110"
                          style={{ backgroundColor: getColor(count) }}
                          role="gridcell"
                          aria-label={`${day} ${month}: ${getContribution(count)}`}
                        />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{day}, {month}</p>
                        <p>{getContribution(count)}</p>
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}
```

## Types
```typescript
interface WeeklyData {
  day: string;
  completed: number;
  total: number;
  pending: number;
}

interface DailyProductivity {
  date: string;
  completed: number;
  created: number;
  avgTimeSpent: number;
}

interface ProjectDistribution {
  name: string;
  value: number;
  color: string;
}

interface PriorityDistribution {
  priority: string;
  count: number;
  color: string;
}

interface CompletionRateData {
  week: string;
  rate: number;
}

interface HeatmapData {
  month: string;
  dayOfWeek: number;
  count: number;
  date: string;
}
```

## Layout Options

### Full Page Dashboard
```tsx
export default function AnalyticsPage() {
  const { tasks } = useTaskStore();

  // Aggregate data
  const stats = useMemo(() => ({
    total: tasks.length,
    completed: tasks.filter(t => t.status === 'COMPLETED').length,
    pending: tasks.filter(t => ['PENDING', 'IN_PROGRESS'].includes(t.status)).length,
    overdue: tasks.filter(t => t.status !== 'COMPLETED' && t.dueDate && new Date(t.dueDate) < new Date()).length,
  }), [tasks]);

  const weeklyData = useMemo(() => getWeeklyData(tasks), [tasks]);
  const distribution = useMemo(() => getProjectDistribution(tasks), [tasks]);
  const priorityDist = useMemo(() => getPriorityDistribution(tasks), [tasks]);
  const productivityTrend = useMemo(() => getProductivityTrend(tasks), [tasks]);
  const heatmapData = useMemo(() => getHeatmapData(tasks), [tasks]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.06,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="p-6 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold">📊 Analytics</h1>
          <p className="text-muted-foreground">Your productivity overview</p>
        </div>
        <Select
          options={[
            { label: "Last 7 days", value: "7d" },
            { label: "Last 30 days", value: "30d" },
            { label: "Last 90 days", value: "90d" },
          ]}
        />
      </motion.div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <motion.div variants={itemVariants}>
          <StatCard title="Total Tasks" value={stats.total} change={5} icon={<CheckCircle2 />} color="var(--primary)" />
        </motion.div>
        <motion.div variants={itemVariants}>
          <StatCard title="Completed" value={stats.completed} change={8} icon={<TrendingUp />} color="var(--success)" />
        </motion.div>
        <motion.div variants={itemVariants}>
          <StatCard title="Pending" value={stats.pending} change={-2} icon={<Clock />} color="var(--warning)" />
        </motion.div>
        <motion.div variants={itemVariants}>
          <StatCard title="Overdue" value={stats.overdue} change={3} icon={<AlertTriangle />} color="var(--destructive)" />
        </motion.div>
      </motion.div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 lg:grid-cols-2 gap-4"
      >
        <motion.div variants={itemVariants} className="bg-card rounded-xl border p-4">
          <h3 className="text-sm font-semibold mb-2">Weekly Completion</h3>
          <WeeklyCompletionChart data={weeklyData} />
        </motion.div>

        <motion.div variants={itemVariants} className="bg-card rounded-xl border p-4">
          <h3 className="text-sm font-semibold mb-2">Streak</h3>
          <div className="flex justify-center">
            <StreakRing streak={5} goal={7} />
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="bg-card rounded-xl border p-4 lg:col-span-2">
          <h3 className="text-sm font-semibold mb-2">Productivity Trend</h3>
          <ProductivityAreaChart data={productivityTrend} />
        </motion.div>

        <motion.div variants={itemVariants} className="bg-card rounded-xl border p-4">
          <h3 className="text-sm font-semibold mb-2">Task Distribution</h3>
          <TaskDistributionChart data={distribution} />
        </motion.div>

        <motion.div variants={itemVariants} className="bg-card rounded-xl border p-4">
          <h3 className="text-sm font-semibold mb-2">Priority Breakdown</h3>
          <PriorityDistributionChart data={priorityDist} />
        </motion.div>

        <motion.div variants={itemVariants} className="bg-card rounded-xl border p-4 lg:col-span-2">
          <h3 className="text-sm font-semibold mb-2">Completion Heatmap</h3>
          <CompletionHeatmap data={heatmapData} />
        </motion.div>
      </motion.div>
    </div>
  );
}
```

## Animation Standards for Charts
1. **Entrance:** Charts animate in with `opacity 0→1` + `y: 20→0` (0.4s spring)
2. **Data Update:** Smooth transitions between data states (0.6s ease)
3. **Hover:** Tooltips appear with 150ms fade-in
4. **Loading:** Show skeleton/shimmer before data loads
5. **Empty State:** Illustration + "No data yet" message with breathe animation

## Accessibility
- All charts have `aria-label` describing what they show
- `role="img"` on chart containers
- Tooltips are readable by screen readers
- Color choices pass WCAG AA contrast
- Provide text summary of key data below charts
- Support `prefers-reduced-motion` — disable animations

This skill ensures the Todo Website has beautiful, informative, and accessible data visualizations.
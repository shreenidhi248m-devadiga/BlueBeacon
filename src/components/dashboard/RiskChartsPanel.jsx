import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, TrendingUp } from 'lucide-react';

function CustomDistributionTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;

  return (
    <div className="min-w-[170px] rounded-xl border border-slate-200/90 bg-white/95 p-3 shadow-lg shadow-sky-950/10 backdrop-blur-xs">
      <p className="mb-2 border-b border-slate-100 pb-1.5 font-display text-xs font-bold text-slate-900">
        {label}
      </p>
      <div className="space-y-1.5 text-xs">
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 text-slate-600">
            <span className="h-2 w-2 rounded-full bg-sky-600" />
            Risk Index
          </span>
          <span className="font-mono font-semibold text-slate-900 tabular-nums">
            {row?.riskScore ?? 0}/100
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 text-slate-600">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            Alerts
          </span>
          <span className="font-mono font-semibold text-slate-900 tabular-nums">
            {row?.alerts ?? 0}
          </span>
        </div>
        {row?.activeBoats !== undefined && (
          <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-1 text-[11px] text-slate-500">
            <span>Active Vessels</span>
            <span className="font-mono font-semibold text-slate-700 tabular-nums">
              {row.activeBoats}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function CustomTrendTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;

  return (
    <div className="min-w-[175px] rounded-xl border border-slate-200/90 bg-white/95 p-3 shadow-lg shadow-sky-950/10 backdrop-blur-xs">
      <p className="mb-2 border-b border-slate-100 pb-1.5 font-display text-xs font-bold text-slate-900">
        {label}
      </p>
      <div className="space-y-1.5 text-xs">
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 text-slate-600">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Reporting Boats
          </span>
          <span className="font-mono font-semibold text-slate-900 tabular-nums">
            {row?.reportingBoats ?? 0}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 text-slate-600">
            <span className="h-2 w-2 rounded-full bg-sky-600" />
            Risk Index
          </span>
          <span className="font-mono font-semibold text-slate-900 tabular-nums">
            {row?.riskIndex ?? 0}/100
          </span>
        </div>
        {row?.sosCount !== undefined && (
          <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-1 text-[11px] text-slate-500">
            <span>SOS Logged</span>
            <span className="font-mono font-semibold text-slate-700 tabular-nums">
              {row.sosCount}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export function RiskChartsPanel({ analytics, compact = false }) {
  if (!analytics) return null;

  const { regionalDistribution = [], trendSeries = [], rangeLabel } = analytics;
  const chartHeight = compact ? 230 : 285;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* Regional Risk Distribution */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-sm shadow-sky-950/[0.04] transition-all duration-200 hover:border-sky-300/80 hover:shadow-md">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#061A38] via-sky-500 to-cyan-400"
        />
        <div className="mb-3 flex flex-wrap items-start justify-between gap-2 pt-0.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-sky-200/80 bg-sky-50 text-sky-600">
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">
                Regional Risk Distribution
              </h3>
              <p className="text-xs text-slate-500">{rangeLabel}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
              <span className="h-2 w-2 rounded-full bg-sky-600" />
              Risk Index
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Alerts
            </span>
          </div>
        </div>

        <div style={{ width: '100%', height: chartHeight }}>
          <ResponsiveContainer>
            <BarChart
              data={regionalDistribution}
              barGap={6}
              margin={{ top: 10, right: -10, left: -16, bottom: 4 }}
            >
              <defs>
                <linearGradient id="riskBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0EA5E9" />
                  <stop offset="100%" stopColor="#0369A1" />
                </linearGradient>
                <linearGradient id="alertsBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FBBF24" />
                  <stop offset="100%" stopColor="#F59E0B" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="region"
                interval={0}
                tick={{ fontSize: 11, fill: '#475569' }}
                axisLine={{ stroke: '#CBD5E1' }}
                tickLine={false}
              />
              <YAxis
                yAxisId="risk"
                domain={[0, 100]}
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                yAxisId="alerts"
                orientation="right"
                allowDecimals={false}
                tick={{ fontSize: 11, fill: '#D97706' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: 'rgba(14, 165, 233, 0.06)', radius: 8 }}
                content={<CustomDistributionTooltip />}
              />
              <Bar
                yAxisId="risk"
                dataKey="riskScore"
                name="Risk Index"
                fill="url(#riskBarGrad)"
                barSize={18}
                radius={[6, 6, 0, 0]}
              />
              <Bar
                yAxisId="alerts"
                dataKey="alerts"
                name="Alerts"
                fill="url(#alertsBarGrad)"
                barSize={18}
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Risk Trend Chart */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-sm shadow-sky-950/[0.04] transition-all duration-200 hover:border-sky-300/80 hover:shadow-md">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-cyan-500 to-emerald-400"
        />
        <div className="mb-3 flex flex-wrap items-start justify-between gap-2 pt-0.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-200/80 bg-emerald-50 text-emerald-700">
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">
                Maritime Risk &amp; Reporting Trend
              </h3>
              <p className="text-xs text-slate-500">{rangeLabel}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Reporting Boats
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
              <span className="h-2 w-2 rounded-full bg-sky-600" />
              Risk Index
            </span>
          </div>
        </div>

        <div style={{ width: '100%', height: chartHeight }}>
          <ResponsiveContainer>
            <AreaChart
              data={trendSeries}
              margin={{ top: 10, right: 12, left: -16, bottom: 4 }}
            >
              <defs>
                <linearGradient id="riskFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0284C7" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#0284C7" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="boatsFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.24} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="period"
                tick={{ fontSize: 11, fill: '#475569' }}
                axisLine={{ stroke: '#CBD5E1' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTrendTooltip />} />
              <Area
                type="monotone"
                dataKey="reportingBoats"
                name="Reporting Boats"
                stroke="#10B981"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: '#ffffff', stroke: '#10B981', strokeWidth: 2 }}
                activeDot={{ r: 5.5, fill: '#10B981', stroke: '#ffffff', strokeWidth: 2 }}
                fillOpacity={1}
                fill="url(#boatsFill)"
              />
              <Area
                type="monotone"
                dataKey="riskIndex"
                name="Risk Index"
                stroke="#0284C7"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: '#ffffff', stroke: '#0284C7', strokeWidth: 2 }}
                activeDot={{ r: 5.5, fill: '#0284C7', stroke: '#ffffff', strokeWidth: 2 }}
                fillOpacity={1}
                fill="url(#riskFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

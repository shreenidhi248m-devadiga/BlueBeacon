import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';

export function RiskChartsPanel({ analytics, compact = false }) {
  if (!analytics) return null;

  const { regionalDistribution = [], trendSeries = [], rangeLabel } = analytics;
  const chartHeight = compact ? 220 : 280;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* Regional Risk Distribution */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">
              Regional Risk Distribution
            </h3>
            <p className="text-xs text-slate-500">{rangeLabel}</p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
            <BarChart3 className="h-3 w-3 text-sky-600" aria-hidden="true" />
            Demo Data
          </span>
        </div>

        <div style={{ width: '100%', height: chartHeight }}>
          <ResponsiveContainer>
            <BarChart data={regionalDistribution} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis
                dataKey="region"
                tick={{ fontSize: 11, fill: '#475569' }}
                axisLine={{ stroke: '#CBD5E1' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#475569' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  borderColor: '#E2E8F0',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar
                dataKey="riskScore"
                name="Risk Index"
                fill="#0284C7"
                radius={[6, 6, 0, 0]}
              />
              <Bar
                dataKey="alerts"
                name="Alerts"
                fill="#06B6D4"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Risk Trend Chart */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">
              Maritime Risk &amp; Reporting Trend
            </h3>
            <p className="text-xs text-slate-500">{rangeLabel}</p>
          </div>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
            Demo Data
          </span>
        </div>

        <div style={{ width: '100%', height: chartHeight }}>
          <ResponsiveContainer>
            <AreaChart data={trendSeries} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="riskFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0284C7" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#0284C7" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="boatsFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis
                dataKey="period"
                tick={{ fontSize: 11, fill: '#475569' }}
                axisLine={{ stroke: '#CBD5E1' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#475569' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  borderColor: '#E2E8F0',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Area
                type="monotone"
                dataKey="riskIndex"
                name="Risk Index"
                stroke="#0284C7"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#riskFill)"
              />
              <Area
                type="monotone"
                dataKey="reportingBoats"
                name="Reporting Boats"
                stroke="#0891B2"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#boatsFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

import React from 'react';
import { Activity, Cpu, HardDrive, Server } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import MetricCard from '../components/common/MetricCard';
import SectionCard from '../components/common/SectionCard';
import StatusBadge from '../components/common/StatusBadge';
import { RESOURCE_USAGE_CHART_DATA, SERVERS_DATA } from '../data/mockData';

function UsageBar({ label, percent }) {
  const barColor =
    percent >= 85
      ? 'bg-rose-500'
      : percent >= 70
      ? 'bg-amber-500'
      : 'bg-blue-600';

  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-600">{label}</span>
        <span className="font-mono font-semibold text-slate-800">{percent}%</span>
      </div>
      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all ${barColor}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export function ServerHealthPage() {
  const healthyCount = SERVERS_DATA.filter((s) => s.status === 'healthy').length;
  const criticalCount = SERVERS_DATA.filter((s) => s.status === 'critical').length;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Managed Hosts"
          value={SERVERS_DATA.length}
          subtitle="Ubuntu & Debian cluster"
          icon={Server}
          tone="blue"
        />
        <MetricCard
          title="Healthy Nodes"
          value={healthyCount}
          subtitle="Within normal load thresholds"
          icon={Activity}
          tone="green"
        />
        <MetricCard
          title="Critical Nodes"
          value={criticalCount}
          subtitle="High CPU & memory pressure"
          icon={Cpu}
          tone="red"
        />
        <MetricCard
          title="Avg Disk Usage"
          value="52%"
          subtitle="Persistent SSD volumes"
          icon={HardDrive}
          tone="slate"
        />
      </div>

      <SectionCard
        title="Node Resource Comparison"
        subtitle="CPU vs Memory utilization across all 8 servers"
      >
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={RESOURCE_USAGE_CHART_DATA}
              margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="node" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} unit="%" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="cpu" name="CPU %" fill="#2563eb" radius={[6, 6, 0, 0]} />
              <Bar dataKey="memory" name="Memory %" fill="#60a5fa" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </SectionCard>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {SERVERS_DATA.map((srv) => (
          <div
            key={srv.id}
            className={`rounded-2xl border bg-white p-5 shadow-soft ${
              srv.status === 'critical'
                ? 'border-rose-200 ring-1 ring-rose-100'
                : 'border-slate-200/80'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-mono text-sm font-bold text-slate-900">
                  {srv.name}
                </h3>
                <p className="text-xs text-slate-500">{srv.role}</p>
              </div>
              <StatusBadge
                status={srv.status}
                label={srv.status === 'healthy' ? 'Healthy' : 'Critical'}
                pulse={srv.status === 'critical'}
              />
            </div>

            <div className="mt-4 space-y-3">
              <UsageBar label="CPU" percent={srv.cpu} />
              <UsageBar label="Memory" percent={srv.memory} />
              <UsageBar label="Disk" percent={srv.disk} />
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-500">
              <span className="font-mono">{srv.ip}</span>
              <span>Load: {srv.loadAvg}</span>
              <span>Up: {srv.uptime}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ServerHealthPage;

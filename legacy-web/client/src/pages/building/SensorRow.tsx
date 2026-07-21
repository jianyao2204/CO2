import { useState } from 'react';
import { AlertTriangle, ChevronDown } from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { building as buildingApi } from '@/api';
import type {
  SensorSummary,
  SensorDetail,
  StatusLevel,
} from '@shared/api.interface';
import { BUILDING_STATUS_META, formatDateTime } from './status-meta';

interface SensorRowProps {
  sensor: SensorSummary;
}

interface Metric {
  label: string;
  value: number;
  unit: string;
}

const metricValueClass = (status: StatusLevel): string => {
  if (status === 'alarm') return 'text-destructive';
  if (status === 'warning') return 'text-warning';
  return 'text-foreground';
};

const MetricCell = ({
  metric,
  status,
}: {
  metric: Metric;
  status: StatusLevel;
}) => (
  <div className="flex flex-1 flex-col items-center">
    <span
      className={`font-serif text-lg tabular-nums tracking-tight ${metricValueClass(
        status,
      )}`}
    >
      {metric.value}
    </span>
    <span className="text-xs text-muted-foreground">
      {metric.label} {metric.unit}
    </span>
  </div>
);

const SensorRow = ({ sensor }: SensorRowProps) => {
  const [expanded, setExpanded] = useState<boolean>(false);
  const [detail, setDetail] = useState<SensorDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState<boolean>(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  const abnormal = sensor.status !== 'normal';

  const coreMetrics: Metric[] = [
    { label: 'Temp', value: sensor.temperature, unit: '℃' },
    { label: 'Humidity', value: sensor.humidity, unit: '%' },
    { label: 'CO₂', value: sensor.co2, unit: 'ppm' },
  ];

  const handleToggle = async () => {
    const next = !expanded;
    setExpanded(next);
    if (next && !detail && !loadingDetail) {
      setLoadingDetail(true);
      setDetailError(null);
      try {
        const res = await buildingApi.getSensorDetail(sensor.id);
        setDetail(res);
      } catch (err) {
        logger.error(
          `load sensor detail failed: ${
            err instanceof Error ? err.message : 'unknown'
          }`,
        );
        setDetailError('Failed to load extended metrics');
      } finally {
        setLoadingDetail(false);
      }
    }
  };

  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          {abnormal && (
            <AlertTriangle
              className={`size-4 shrink-0 ${
                sensor.status === 'alarm'
                  ? 'text-destructive'
                  : 'text-warning'
              }`}
            />
          )}
          <span className="truncate text-sm font-medium text-foreground">
            {sensor.name}
          </span>
        </div>
        <span className="shrink-0 text-xs text-muted-foreground">
          {formatDateTime(sensor.recordedAt)}
        </span>
      </div>

      <div className="mt-3 flex items-stretch">
        {coreMetrics.map((m: Metric) => (
          <MetricCell key={m.label} metric={m} status={sensor.status} />
        ))}
      </div>

      <button
        type="button"
        onClick={handleToggle}
        className="mt-2 flex w-full items-center justify-center gap-1 rounded-md py-1 text-xs text-muted-foreground transition hover:bg-accent"
      >
        More metrics
        <ChevronDown
          className={`size-3 transition-transform ${
            expanded ? 'rotate-180' : ''
          }`}
        />
      </button>

      {expanded && (
        <div className="mt-2 border-t border-border pt-2">
          {loadingDetail && (
            <p className="py-2 text-center text-xs text-muted-foreground">
              Loading...
            </p>
          )}
          {!loadingDetail && detailError && (
            <p className="py-2 text-center text-xs text-destructive">
              {detailError}
            </p>
          )}
          {!loadingDetail && !detailError && detail && (
            <div className="flex items-stretch">
              <MetricCell
                metric={{
                  label: 'PM2.5',
                  value: detail.pm25,
                  unit: 'μg/m³',
                }}
                status={detail.status}
              />
              <MetricCell
                metric={{
                  label: 'TVOC',
                  value: detail.tvoc,
                  unit: 'mg/m³',
                }}
                status={detail.status}
              />
            </div>
          )}
        </div>
      )}

      {abnormal && (
        <span
          className={`mt-2 inline-block rounded-full px-2 py-0.5 text-xs ${
            BUILDING_STATUS_META[sensor.status].badge
          }`}
        >
          {BUILDING_STATUS_META[sensor.status].label}
        </span>
      )}
    </div>
  );
};

export default SensorRow;

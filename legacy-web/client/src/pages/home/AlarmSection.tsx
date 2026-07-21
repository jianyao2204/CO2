import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, BellOff, ChevronRight } from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { alarm as alarmApi } from '@/api';
import type { AlarmListItem } from '@shared/api.interface';
import { METRIC_LABEL, SEVERITY_META, formatTime } from '@/pages/alarm/alarm-meta';

const AlarmSection = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState<AlarmListItem[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await alarmApi.getPendingAlarms();
        if (active) {
          setItems(res?.items ?? []);
          setTotal(res?.pendingTotal ?? 0);
        }
      } catch (err) {
        logger.error(
          `load alarms failed: ${
            err instanceof Error ? err.message : 'unknown'
          }`,
        );
        if (active) setError('Failed to load alarms, please try again later');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section>
      {!loading && !error && total > 0 && (
        <div className="mb-3 flex items-center justify-end">
          <span className="inline-flex items-center rounded-full bg-destructive px-2.5 py-0.5 text-xs font-bold text-destructive-foreground">
            {total} pending
          </span>
        </div>
      )}

      {loading && (
        <div className="py-10 text-center text-sm text-muted-foreground">
          Loading...
        </div>
      )}

      {!loading && error && (
        <div className="rounded-xl border border-border bg-card p-4 text-center text-sm text-destructive">
          {error}
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-card py-10 text-center">
          <BellOff className="size-8 text-muted-foreground/60" />
          <p className="text-sm text-muted-foreground">No pending alarms</p>
          <p className="text-xs text-muted-foreground/70">Everything is running normally</p>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <div className="space-y-3" data-ai-section-type="card-list">
          {items.map((item: AlarmListItem) => {
            const sev = SEVERITY_META[item.severity];
            return (
              <div
                key={item.id}
                onClick={() => navigate(`/alarms/${item.id}`)}
                className="relative cursor-pointer overflow-hidden rounded-xl border border-border bg-card p-4 pl-5 shadow-sm transition hover:bg-accent active:scale-[0.98]"
              >
                <span
                  className={`absolute inset-y-0 left-0 w-1 ${sev.bar}`}
                  aria-hidden
                />
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="size-4 shrink-0 text-destructive" />
                      <p className="truncate font-bold text-foreground">
                        {item.buildingName}
                      </p>
                    </div>
                    <p className="mt-1 truncate text-sm text-muted-foreground">
                      {item.areaName} · {item.sensorName}
                    </p>
                    <p className="mt-1.5 text-sm">
                      <span className="text-muted-foreground">
                        {METRIC_LABEL[item.metric] ?? item.metric}
                      </span>
                      <span className="ml-1.5 font-serif font-bold tabular-nums tracking-tight text-foreground">
                        {item.value}
                        {item.unit}
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground/80">
                      {formatTime(item.triggeredAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${sev.badge}`}
                    >
                      {sev.label}
                    </span>
                    <ChevronRight className="size-4 text-muted-foreground/50" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default AlarmSection;

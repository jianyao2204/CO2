import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Building2 } from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { building as buildingApi } from '@/api';
import type { BuildingListItem, StatusLevel } from '@shared/api.interface';

const STATUS_META: Record<
  StatusLevel,
  { label: string; className: string }
> = {
  normal: { label: 'Normal', className: 'bg-success/15 text-success' },
  warning: { label: 'Warning', className: 'bg-warning/15 text-warning' },
  alarm: { label: 'Alarm', className: 'bg-destructive/15 text-destructive' },
};

const BuildingSection = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState<BuildingListItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await buildingApi.getBuildings();
        if (active) setItems(res?.items ?? []);
      } catch (err) {
        logger.error(
          `load buildings failed: ${
            err instanceof Error ? err.message : 'unknown'
          }`,
        );
        if (active) setError('Failed to load buildings, please try again later');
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
          <Building2 className="size-8 text-muted-foreground/60" />
          <p className="text-sm text-muted-foreground">No authorized buildings</p>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <div className="space-y-3" data-ai-section-type="card-list">
          {items.map((item: BuildingListItem) => {
            const meta = STATUS_META[item.status];
            return (
              <div
                key={item.id}
                onClick={() => navigate(`/buildings/${item.id}`)}
                className="cursor-pointer rounded-xl border border-border bg-card p-4 shadow-sm transition hover:bg-accent active:scale-[0.98]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-foreground">
                      {item.name}
                    </p>
                    <p className="mt-0.5 truncate text-sm text-muted-foreground">
                      {item.location}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${meta.className}`}
                    >
                      {meta.label}
                    </span>
                    {item.alarmCount > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-destructive px-2 py-0.5 text-xs font-bold text-destructive-foreground">
                        <AlertTriangle className="size-3" />
                        {item.alarmCount} Alarms
                      </span>
                    )}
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

export default BuildingSection;

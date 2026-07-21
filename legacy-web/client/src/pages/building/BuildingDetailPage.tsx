import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, ChevronLeft, RefreshCw } from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { building as buildingApi } from '@/api';
import type {
  BuildingOverview,
  FloorItem,
  AreaSummary,
} from '@shared/api.interface';
import { BUILDING_STATUS_META, formatDateTime } from './status-meta';
import FloorAccordion from './FloorAccordion';

interface AbnormalPoint {
  floorName: string;
  areaName: string;
  status: AreaSummary['status'];
}

const BuildingDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [overview, setOverview] = useState<BuildingOverview | null>(null);
  const [floors, setFloors] = useState<FloorItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const load = useCallback(async () => {
    if (!id) return;
    setError(null);
    try {
      const [overviewRes, floorsRes] = await Promise.all([
        buildingApi.getBuildingOverview(id),
        buildingApi.getBuildingFloors(id),
      ]);
      setOverview(overviewRes);
      setFloors(floorsRes?.items ?? []);
    } catch (err) {
      logger.error(
        `load building detail failed: ${
          err instanceof Error ? err.message : 'unknown'
        }`,
      );
      setError('Failed to load building details, please try again later');
    }
  }, [id]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      setLoading(true);
      await load();
      if (active) setLoading(false);
    };
    run();
    return () => {
      active = false;
    };
  }, [load]);

  const handleRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const abnormalPoints: AbnormalPoint[] = [];
  for (const f of floors) {
    for (const a of f.areas) {
      if (a.status !== 'normal') {
        abnormalPoints.push({
          floorName: f.name,
          areaName: a.name,
          status: a.status,
        });
      }
    }
  }

  if (loading) {
    return (
      <div className="py-20 text-center text-sm text-muted-foreground">
        Loading...
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex items-center gap-1 text-sm text-muted-foreground"
        >
          <ChevronLeft className="size-4" />
          Back
        </button>
        <div className="rounded-xl border border-border bg-card p-4 text-center text-sm text-destructive">
          {error}
        </div>
      </div>
    );
  }

  const statusMeta = overview
    ? BUILDING_STATUS_META[overview.status]
    : BUILDING_STATUS_META.normal;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 text-sm text-muted-foreground transition hover:text-foreground"
          >
            <ChevronLeft className="size-5" />
            Back
          </button>
          <button
            type="button"
            onClick={handleRefresh}
            className="flex items-center gap-1 rounded-full px-2 py-1 text-sm text-primary transition hover:bg-accent"
          >
            <RefreshCw
              className={`size-4 ${refreshing ? 'animate-spin' : ''}`}
            />
            Refresh
          </button>
        </div>

        <div className="mt-2 flex items-center gap-2">
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            {overview?.name || 'Building'}
          </h1>
          <span
            className={`rounded-full px-2 py-0.5 text-xs ${statusMeta.badge}`}
          >
            {statusMeta.label}
          </span>
        </div>

        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <span>{overview?.sensorCount ?? 0} monitoring points</span>
          <span>Updated: {formatDateTime(overview?.updatedAt)}</span>
        </div>
      </div>

      {/* Anomaly banner */}
      {abnormalPoints.length > 0 && (
        <div className="rounded-xl border-l-[3px] border-destructive bg-destructive/5 p-3">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-destructive">
            <AlertTriangle className="size-4" />
            Abnormal points ({abnormalPoints.length})
          </div>
          <ul className="mt-1.5 space-y-1">
            {abnormalPoints.map((p: AbnormalPoint, idx: number) => (
              <li
                key={`${p.floorName}-${p.areaName}-${idx}`}
                className="flex items-center gap-1.5 text-xs text-foreground"
              >
                <span
                  className={`size-1.5 rounded-full ${
                    BUILDING_STATUS_META[p.status].dot
                  }`}
                />
                {p.floorName} · {p.areaName}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Floor funnel */}
      {floors.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card py-10 text-center text-sm text-muted-foreground">
          No floor data
        </div>
      ) : (
        <div className="space-y-3">
          {floors.map((f: FloorItem) => (
            <FloorAccordion key={f.id} floor={f} />
          ))}
        </div>
      )}
    </div>
  );
};

export default BuildingDetailPage;

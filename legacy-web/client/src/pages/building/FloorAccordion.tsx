import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { building as buildingApi } from '@/api';
import type {
  FloorItem,
  AreaSummary,
  SensorSummary,
} from '@shared/api.interface';
import { BUILDING_STATUS_META } from './status-meta';
import SensorRow from './SensorRow';

interface FloorAccordionProps {
  floor: FloorItem;
}

interface AreaState {
  loading: boolean;
  error: string | null;
  sensors: SensorSummary[] | null;
}

const FloorAccordion = ({ floor }: FloorAccordionProps) => {
  const [open, setOpen] = useState<boolean>(false);
  const [openAreas, setOpenAreas] = useState<Record<string, boolean>>({});
  const [areaData, setAreaData] = useState<Record<string, AreaState>>({});

  const floorMeta = BUILDING_STATUS_META[floor.status];

  const toggleArea = async (areaId: string) => {
    const nextOpen = !openAreas[areaId];
    setOpenAreas((prev) => ({ ...prev, [areaId]: nextOpen }));

    if (nextOpen && !areaData[areaId]) {
      setAreaData((prev) => ({
        ...prev,
        [areaId]: { loading: true, error: null, sensors: null },
      }));
      try {
        const res = await buildingApi.getAreaSensors(areaId);
        setAreaData((prev) => ({
          ...prev,
          [areaId]: {
            loading: false,
            error: null,
            sensors: res?.items ?? [],
          },
        }));
      } catch (err) {
        logger.error(
          `load area sensors failed: ${
            err instanceof Error ? err.message : 'unknown'
          }`,
        );
        setAreaData((prev) => ({
          ...prev,
          [areaId]: {
            loading: false,
            error: 'Failed to load sensors',
            sensors: null,
          },
        }));
      }
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 px-4 py-3 transition hover:bg-accent"
      >
        <div className="flex items-center gap-2">
          <span className={`size-2.5 rounded-full ${floorMeta.dot}`} />
          <span className="font-bold text-foreground">{floor.name}</span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs ${floorMeta.badge}`}
          >
            {floorMeta.label}
          </span>
        </div>
        <ChevronDown
          className={`size-4 text-muted-foreground transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div className="space-y-2 border-t border-border px-3 py-3">
          {floor.areas.length === 0 && (
            <p className="py-2 text-center text-sm text-muted-foreground">
              No areas on this floor
            </p>
          )}
          {floor.areas.map((areaItem: AreaSummary) => {
            const areaMeta = BUILDING_STATUS_META[areaItem.status];
            const state = areaData[areaItem.id];
            const isOpen = openAreas[areaItem.id] ?? false;
            return (
              <div
                key={areaItem.id}
                className="rounded-lg border border-border/70 bg-background"
              >
                <button
                  type="button"
                  onClick={() => toggleArea(areaItem.id)}
                  className="flex w-full items-center justify-between gap-2 px-3 py-2.5 transition hover:bg-accent"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`size-2 rounded-full ${areaMeta.dot}`}
                    />
                    <span className="text-sm font-medium text-foreground">
                      {areaItem.name}
                    </span>
                  </div>
                  <ChevronDown
                    className={`size-4 text-muted-foreground transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="space-y-2 px-3 pb-3">
                    {state?.loading && (
                      <p className="py-2 text-center text-xs text-muted-foreground">
                        Loading...
                      </p>
                    )}
                    {state?.error && (
                      <p className="py-2 text-center text-xs text-destructive">
                        {state.error}
                      </p>
                    )}
                    {state &&
                      !state.loading &&
                      !state.error &&
                      (state.sensors?.length ?? 0) === 0 && (
                        <p className="py-2 text-center text-xs text-muted-foreground">
                          No sensors
                        </p>
                      )}
                    {state?.sensors?.map((s: SensorSummary) => (
                      <SensorRow key={s.id} sensor={s} />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default FloorAccordion;

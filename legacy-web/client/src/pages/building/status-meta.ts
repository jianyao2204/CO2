import type { StatusLevel } from '@shared/api.interface';

export interface StatusMeta {
  label: string;
  badge: string;
  dot: string;
  text: string;
}

export const BUILDING_STATUS_META: Record<StatusLevel, StatusMeta> = {
  normal: {
    label: 'Normal',
    badge: 'bg-success/15 text-success',
    dot: 'bg-success',
    text: 'text-foreground',
  },
  warning: {
    label: 'Warning',
    badge: 'bg-warning/15 text-warning',
    dot: 'bg-warning',
    text: 'text-warning',
  },
  alarm: {
    label: 'Alarm',
    badge: 'bg-destructive/15 text-destructive',
    dot: 'bg-destructive',
    text: 'text-destructive',
  },
};

export function formatDateTime(iso: string | undefined | null): string {
  if (!iso) return '--';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime()) || date.getTime() === 0) return '--';
  return date.toLocaleString('en-US', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

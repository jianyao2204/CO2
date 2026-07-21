import type { AlarmSeverity, SensorMetric, StatusLevel } from '@shared/api.interface';

export const METRIC_LABEL: Record<SensorMetric, string> = {
  temperature: 'Temperature',
  humidity: 'Humidity',
  co2: 'CO₂',
  pm25: 'PM2.5',
  tvoc: 'TVOC',
};

export const SEVERITY_META: Record<
  AlarmSeverity,
  { label: string; badge: string; bar: string }
> = {
  high: {
    label: 'High',
    badge: 'bg-destructive/15 text-destructive',
    bar: 'bg-destructive',
  },
  medium: {
    label: 'Medium',
    badge: 'bg-warning/15 text-warning',
    bar: 'bg-warning',
  },
  low: {
    label: 'Low',
    badge: 'bg-muted text-muted-foreground',
    bar: 'bg-muted-foreground/40',
  },
};

export const ALARM_STATUS_META: Record<
  StatusLevel | 'recovered' | 'handled' | 'pending',
  { label: string; className: string }
> = {
  normal: { label: 'Normal', className: 'bg-success/15 text-success' },
  warning: { label: 'Warning', className: 'bg-warning/15 text-warning' },
  alarm: { label: 'Alarm', className: 'bg-destructive/15 text-destructive' },
  pending: { label: 'Pending', className: 'bg-destructive/15 text-destructive' },
  handled: { label: 'Handled', className: 'bg-success/15 text-success' },
  recovered: { label: 'Recovered', className: 'bg-success/15 text-success' },
};

export const formatTime = (iso: string): string => {
  try {
    return new Date(iso).toLocaleString('en-US', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
};

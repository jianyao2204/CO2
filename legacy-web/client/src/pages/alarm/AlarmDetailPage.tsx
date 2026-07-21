import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { UserDisplay } from '@/components/business-ui/user-display';
import { alarm as alarmApi } from '@/api';
import type { AlarmDetail } from '@shared/api.interface';
import {
  METRIC_LABEL,
  SEVERITY_META,
  ALARM_STATUS_META,
  formatTime,
} from './alarm-meta';

const HANDLE_RESULTS: { value: string; label: string }[] = [
  { value: 'fixed', label: 'Fixed' },
  { value: 'adjusted', label: 'Device adjusted' },
  { value: 'false_alarm', label: 'False alarm' },
  { value: 'escalated', label: 'Escalated' },
];

const InfoRow = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex items-center justify-between py-2 text-sm">
    <span className="text-muted-foreground">{label}</span>
    <span className="text-right font-medium text-foreground">{children}</span>
  </div>
);

const AlarmDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [detail, setDetail] = useState<AlarmDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [handleResult, setHandleResult] = useState<string>('fixed');
  const [handleNote, setHandleNote] = useState<string>('');
  const [noteError, setNoteError] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await alarmApi.getAlarmDetail(id);
      setDetail(res);
    } catch (err) {
      logger.error(
        `load alarm detail failed: ${
          err instanceof Error ? err.message : 'unknown'
        }`,
      );
      setError('Failed to load alarm details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async () => {
    if (!id) return;
    if (handleNote.trim() === '') {
      setNoteError(true);
      toast.error('Please enter handling notes');
      return;
    }
    setSubmitting(true);
    try {
      await alarmApi.handleAlarm(id, { handleResult, handleNote: handleNote.trim() });
      toast.success('Alarm handled');
      await load();
    } catch (err) {
      logger.error(
        `handle alarm failed: ${err instanceof Error ? err.message : 'unknown'}`,
      );
      toast.error('Failed to handle alarm, please try again later');
    } finally {
      setSubmitting(false);
    }
  };

  const renderHeader = () => (
    <div className="mb-4 flex items-center gap-2">
      <button
        onClick={() => navigate(-1)}
        className="flex size-9 items-center justify-center rounded-lg hover:bg-accent"
        aria-label="Back"
      >
        <ChevronLeft className="size-5" />
      </button>
      <h1 className="text-lg font-bold tracking-tight">Alarm Details</h1>
    </div>
  );

  if (loading) {
    return (
      <div>
        {renderHeader()}
        <div className="py-16 text-center text-sm text-muted-foreground">
          Loading...
        </div>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div>
        {renderHeader()}
        <div className="rounded-xl border border-border bg-card p-4 text-center text-sm text-destructive">
          {error ?? 'Alarm not found'}
        </div>
      </div>
    );
  }

  const sev = SEVERITY_META[detail.severity];
  const statusMeta = ALARM_STATUS_META[detail.status];
  const isPending = detail.status === 'pending';

  return (
    <div>
      {renderHeader()}

      <div className="relative overflow-hidden rounded-xl border border-border bg-card p-4 pl-5 shadow-sm">
        <span className={`absolute inset-y-0 left-0 w-1.5 ${sev.bar}`} aria-hidden />
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="size-5 text-destructive" />
            <span className="font-bold text-foreground">{detail.buildingName}</span>
          </div>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusMeta.className}`}>
            {statusMeta.label}
          </span>
        </div>

        <div className="mt-3 divide-y divide-border">
          <InfoRow label="Monitoring point">
            {detail.areaName} · {detail.sensorName}
          </InfoRow>
          <InfoRow label="Metric">
            {METRIC_LABEL[detail.metric] ?? detail.metric}
          </InfoRow>
          <InfoRow label="Measured value">
            <span className="font-serif tabular-nums tracking-tight text-base">
              {detail.value}
              {detail.unit}
            </span>
          </InfoRow>
          <InfoRow label="Severity">
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${sev.badge}`}>
              {sev.label}
            </span>
          </InfoRow>
          <InfoRow label="Triggered at">{formatTime(detail.triggeredAt)}</InfoRow>
        </div>
      </div>

      {isPending ? (
        <div className="mt-4 rounded-xl border border-border bg-card p-4 shadow-sm">
          <h2 className="mb-3 font-bold text-foreground">Handle Alarm</h2>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Handling result</Label>
              <Select value={handleResult} onValueChange={setHandleResult}>
                <SelectTrigger>
                  <SelectValue placeholder="Select handling result" />
                </SelectTrigger>
                <SelectContent>
                  {HANDLE_RESULTS.map((r) => (
                    <SelectItem key={r.value} value={r.value}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Handling notes</Label>
              <Textarea
                value={handleNote}
                onChange={(e) => {
                  setHandleNote(e.target.value);
                  if (e.target.value.trim() !== '') setNoteError(false);
                }}
                placeholder="Describe the handling process and result"
                rows={4}
                className={noteError ? 'border-destructive' : ''}
              />
              {noteError && (
                <p className="text-xs text-destructive">Handling notes cannot be empty</p>
              )}
            </div>
            <Button
              onClick={handleSubmit}
              disabled={submitting}
              className="w-full py-3"
            >
              {submitting ? 'Submitting...' : 'Submit'}
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-4 rounded-xl border border-border bg-card p-4 shadow-sm">
          <div className="mb-3 flex items-center gap-2">
            <CheckCircle2 className="size-5 text-success" />
            <h2 className="font-bold text-foreground">Handling Record</h2>
          </div>
          <div className="divide-y divide-border">
            <div className="flex items-center justify-between py-2 text-sm">
              <span className="text-muted-foreground">Handler</span>
              {detail.handlerName ? (
                <UserDisplay value={[detail.handlerName]} size="small" />
              ) : (
                <span className="text-foreground">—</span>
              )}
            </div>
            <InfoRow label="Handled at">
              {detail.handledAt ? formatTime(detail.handledAt) : '—'}
            </InfoRow>
            <InfoRow label="Handling result">
              {HANDLE_RESULTS.find((r) => r.value === detail.handleResult)?.label ??
                detail.handleResult ??
                '—'}
            </InfoRow>
            <div className="py-2 text-sm">
              <p className="mb-1 text-muted-foreground">Handling notes</p>
              <p className="whitespace-pre-wrap break-words text-foreground">
                {detail.handleNote ?? '—'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlarmDetailPage;

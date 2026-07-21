import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import type {
  AlarmListResponse,
  AlarmDetail,
  HandleAlarmRequest,
  HandleAlarmResponse,
  CreateAlarmRequest,
  CreateAlarmResponse,
} from '@shared/api.interface';

export async function getPendingAlarms(): Promise<AlarmListResponse> {
  const res = await axiosForBackend({
    url: '/api/alarms',
    method: 'GET',
  });
  return res.data;
}

export async function getAlarmDetail(id: string): Promise<AlarmDetail> {
  const res = await axiosForBackend({
    url: `/api/alarms/${id}`,
    method: 'GET',
  });
  return res.data;
}

export async function handleAlarm(
  id: string,
  body: HandleAlarmRequest,
): Promise<HandleAlarmResponse> {
  const res = await axiosForBackend({
    url: `/api/alarms/${id}/handle`,
    method: 'POST',
    data: body,
  });
  return res.data;
}

export async function createAlarm(
  body: CreateAlarmRequest,
): Promise<CreateAlarmResponse> {
  const res = await axiosForBackend({
    url: '/api/alarms',
    method: 'POST',
    data: body,
  });
  return res.data;
}

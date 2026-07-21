import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import type {
  BuildingListResponse,
  BuildingOptionListResponse,
  BuildingOverview,
  FloorListResponse,
  SensorListResponse,
  SensorDetail,
} from '@shared/api.interface';

export async function getBuildings(): Promise<BuildingListResponse> {
  const res = await axiosForBackend({ url: '/api/buildings', method: 'GET' });
  return res.data;
}

export async function getAllBuildings(): Promise<BuildingOptionListResponse> {
  const res = await axiosForBackend({
    url: '/api/buildings/all',
    method: 'GET',
  });
  return res.data;
}

export async function getBuildingOverview(
  id: string,
): Promise<BuildingOverview> {
  const res = await axiosForBackend({
    url: `/api/buildings/${id}`,
    method: 'GET',
  });
  return res.data;
}

export async function getBuildingFloors(
  id: string,
): Promise<FloorListResponse> {
  const res = await axiosForBackend({
    url: `/api/buildings/${id}/floors`,
    method: 'GET',
  });
  return res.data;
}

export async function getAreaSensors(
  areaId: string,
): Promise<SensorListResponse> {
  const res = await axiosForBackend({
    url: `/api/areas/${areaId}/sensors`,
    method: 'GET',
  });
  return res.data;
}

export async function getSensorDetail(id: string): Promise<SensorDetail> {
  const res = await axiosForBackend({
    url: `/api/sensors/${id}`,
    method: 'GET',
  });
  return res.data;
}

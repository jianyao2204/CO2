import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';

import type {
  AuthorizationItem,
  AuthorizationListResponse,
  CreateAuthorizationRequest,
  DeleteAuthorizationResponse,
  UpdatePushRequest,
  UpdatePushResponse,
} from '@shared/api.interface';

export async function getAuthorizations(): Promise<AuthorizationListResponse> {
  const res = await axiosForBackend({
    url: '/api/authorizations',
    method: 'GET',
  });
  return res.data;
}

export async function createAuthorization(
  body: CreateAuthorizationRequest,
): Promise<AuthorizationItem> {
  const res = await axiosForBackend({
    url: '/api/authorizations',
    method: 'POST',
    data: body,
  });
  if (res.status === 403) throw new Error('You do not have permission. Please contact an administrator.');
  return res.data;
}

export async function deleteAuthorization(
  id: string,
): Promise<DeleteAuthorizationResponse> {
  const res = await axiosForBackend({
    url: `/api/authorizations/${id}`,
    method: 'DELETE',
  });
  if (res.status === 403) throw new Error('You do not have permission. Please contact an administrator.');
  return res.data;
}

export async function updatePush(
  id: string,
  body: UpdatePushRequest,
): Promise<UpdatePushResponse> {
  const res = await axiosForBackend({
    url: `/api/authorizations/${id}/push`,
    method: 'PATCH',
    data: body,
  });
  if (res.status === 403) throw new Error('You do not have permission. Please contact an administrator.');
  return res.data;
}

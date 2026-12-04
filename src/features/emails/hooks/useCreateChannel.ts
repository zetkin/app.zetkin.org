import { useCallback } from 'react';

import { useApiClient, useAppDispatch } from 'core/hooks';
import {
  channelCreate,
  channelCreated,
  channelCreateError,
} from 'features/emails/store';
import { ZetkinChannel, ZetkinChannelCreateBody } from 'features/emails/types';

export default function useCreateChannel(orgId: number) {
  const dispatch = useAppDispatch();
  const apiClient = useApiClient();

  return useCallback(
    async (body: ZetkinChannelCreateBody) => {
      try {
        dispatch(channelCreate());
        const newConfig = await apiClient.post<ZetkinChannel>(
          `/api2/orgs/${orgId}/channels`,
          body
        );
        dispatch(channelCreated(newConfig));
      } catch (e) {
        dispatch(channelCreateError());
        throw e;
      }
    },
    [apiClient, dispatch, orgId]
  );
}

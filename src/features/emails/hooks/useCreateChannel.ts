import { useCallback } from 'react';

import { useApiClient, useAppDispatch } from 'core/hooks';
import {
  channelCreate,
  channelCreated,
  channelCreateError,
} from 'features/emails/store';
import { ZetkinChannel, ZetkinChannelPostBody } from 'features/emails/types';

export default function useCreateChannel(orgId: number) {
  const dispatch = useAppDispatch();
  const apiClient = useApiClient();

  return useCallback(
    async (body: ZetkinChannelPostBody) => {
      try {
        dispatch(channelCreate());
        const newChannel = await apiClient.post<ZetkinChannel>(
          `/api2/orgs/${orgId}/channels`,
          body
        );
        dispatch(channelCreated(newChannel));
      } catch (e) {
        dispatch(channelCreateError());
        throw e;
      }
    },
    [apiClient, dispatch, orgId]
  );
}

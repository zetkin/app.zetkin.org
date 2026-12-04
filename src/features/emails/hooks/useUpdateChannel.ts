import { useCallback } from 'react';

import { useApiClient, useAppDispatch } from 'core/hooks';
import { ZetkinChannel, ZetkinChannelUpdateBody } from 'features/emails/types';
import { channelUpdated } from 'features/emails/store';

export default function useCreateEmailChannel(orgId: number) {
  const dispatch = useAppDispatch();
  const apiClient = useApiClient();

  return useCallback(
    async (channelId: number, body: ZetkinChannelUpdateBody) => {
      const newConfig = await apiClient.patch<ZetkinChannel>(
        `/api2/orgs/${orgId}/channels/${channelId}`,
        body
      );
      dispatch(channelUpdated(newConfig));
    },
    [apiClient, dispatch, orgId]
  );
}

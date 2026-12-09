import { useCallback } from 'react';

import { useApiClient, useAppDispatch } from 'core/hooks';
import { ZetkinChannel, ZetkinChannelPatchBody } from 'features/emails/types';
import { channelUpdated } from 'features/emails/store';

export default function useUpdateChannel(orgId: number) {
  const dispatch = useAppDispatch();
  const apiClient = useApiClient();

  return useCallback(
    async (channelId: number, body: ZetkinChannelPatchBody) => {
      const updatedChannel = await apiClient.patch<ZetkinChannel>(
        `/api2/orgs/${orgId}/channels/${channelId}`,
        body
      );
      dispatch(channelUpdated(updatedChannel));
    },
    [apiClient, dispatch, orgId]
  );
}

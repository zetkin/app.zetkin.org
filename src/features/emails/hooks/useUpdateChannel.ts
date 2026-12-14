import { useCallback } from 'react';

import { useApiClient, useAppDispatch } from 'core/hooks';
import { ZetkinChannel, ZetkinChannelPatchBody } from 'features/emails/types';
import {
  channelUpdate,
  channelUpdated,
  channelUpdateError,
} from 'features/emails/store';

export default function useUpdateChannel(orgId: number) {
  const dispatch = useAppDispatch();
  const apiClient = useApiClient();

  return useCallback(
    async (channelId: number, body: ZetkinChannelPatchBody) => {
      try {
        dispatch(channelUpdate());
        const updatedChannel = await apiClient.patch<ZetkinChannel>(
          `/api2/orgs/${orgId}/channels/${channelId}`,
          body
        );
        dispatch(channelUpdated(updatedChannel));
      } catch (e) {
        dispatch(channelUpdateError());
        throw e;
      }
    },
    [apiClient, dispatch, orgId]
  );
}

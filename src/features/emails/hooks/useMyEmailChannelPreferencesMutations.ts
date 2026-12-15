import { useCallback } from 'react';

import { useApiClient, useAppDispatch } from 'core/hooks';
import { myChannelPreferenceUpdated } from '../store';
import { ZetkinChannelPreference } from '../types';

export default function useMyEmailChannelPreferencesMutations(orgId: number) {
  const apiClient = useApiClient();
  const dispatch = useAppDispatch();

  return useCallback(
    async (channelId: number, status: ZetkinChannelPreference['status']) => {
      const preference = await apiClient.patch<ZetkinChannelPreference>(
        `/api2/users/me/email_preferences/${orgId}/channels/${channelId}`,
        { status: status }
      );
      dispatch(myChannelPreferenceUpdated([orgId, preference]));
    },
    [apiClient, dispatch, orgId]
  );
}

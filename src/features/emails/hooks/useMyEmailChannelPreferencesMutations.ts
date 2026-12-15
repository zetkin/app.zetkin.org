import { useCallback } from 'react';

import { useApiClient, useAppDispatch } from 'core/hooks';
import { myChannelPreferenceUpdated } from '../store';
import { ZetkinEmailChannelPreference } from '../types';

export default function useMyEmailChannelPreferencesMutations(orgId: number) {
  const apiClient = useApiClient();
  const dispatch = useAppDispatch();

  return useCallback(
    async (
      channelId: number,
      status: ZetkinEmailChannelPreference['status']
    ) => {
      const preference = await apiClient.patch<ZetkinEmailChannelPreference>(
        `/api2/users/me/email_preferences/${orgId}/channels/${channelId}`,
        { status: status }
      );
      dispatch(myChannelPreferenceUpdated([orgId, preference]));
    },
    [apiClient, dispatch, orgId]
  );
}

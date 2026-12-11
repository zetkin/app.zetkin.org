import { useCallback } from 'react';

import { useApiClient, useAppDispatch } from 'core/hooks';
import { personChannelPreferenceUpdated } from '../store';
import { ZetkinEmailChannelPreference } from '../types';

export default function usePersonEmailChannelPreferencesMutations(
  orgId: number,
  personId: number
) {
  const apiClient = useApiClient();
  const dispatch = useAppDispatch();

  return useCallback(
    async (
      channelId: number,
      status: ZetkinEmailChannelPreference['status']
    ) => {
      const preference = await apiClient.patch<ZetkinEmailChannelPreference>(
        `/api2/orgs/${orgId}/people/${personId}/email_preferences/channels/${channelId}`,
        { status }
      );
      dispatch(personChannelPreferenceUpdated([personId, preference]));
    },
    [apiClient, dispatch, orgId, personId]
  );
}

import { useCallback } from 'react';

import { useApiClient, useAppDispatch } from 'core/hooks';
import { myOrgPreferenceUpdated } from '../store';
import { ZetkinEmailOrgPreference } from '../types';

export default function useMyEmailOrgPreferencesMutations(orgId: number) {
  const apiClient = useApiClient();
  const dispatch = useAppDispatch();

  return useCallback(
    async (status: ZetkinEmailOrgPreference['org_status']) => {
      const preference = await apiClient.patch<ZetkinEmailOrgPreference>(
        `/api2/users/me/email_preferences/${orgId}`,
        { org_status: status }
      );
      dispatch(myOrgPreferenceUpdated(preference));
    },
    [apiClient, dispatch, orgId]
  );
}

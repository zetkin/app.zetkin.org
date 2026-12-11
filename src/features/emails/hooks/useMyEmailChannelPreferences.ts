import { loadListIfNecessary } from 'core/caching/cacheUtils';
import { useApiClient, useAppDispatch, useAppSelector } from 'core/hooks';
import { ZetkinEmailChannelPreference } from '../types';
import { serializeError } from 'utils/storeUtils/serializeError';
import { ZetkinOrganization } from 'utils/types/zetkin';
import {
  myChannelPreferencesError,
  myChannelPreferencesLoad,
  myChannelPreferencesLoaded,
} from '../store';

export default function useMyEmailChannelPreferences(orgId: number) {
  const apiClient = useApiClient();
  const dispatch = useAppDispatch();
  const myEmailChannelPreferences = useAppSelector(
    (state) => state.emails.myChannelPreferencesByOrgId[orgId]
  );

  return loadListIfNecessary(myEmailChannelPreferences, dispatch, {
    actionOnError: (err) =>
      myChannelPreferencesError([orgId, serializeError(err)]),
    actionOnLoad: () => myChannelPreferencesLoad(orgId),
    actionOnSuccess: (preferences) =>
      myChannelPreferencesLoaded([orgId, preferences]),
    loader: async () => {
      const response = await apiClient.getEnvelope<
        ZetkinEmailChannelPreference[],
        { organizations: Record<string, ZetkinOrganization> }
      >(`/api2/users/me/email_preferences/${orgId}/channels`);
      return response.data;
    },
  });
}

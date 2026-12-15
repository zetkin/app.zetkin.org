import { loadListIfNecessary } from 'core/caching/cacheUtils';
import { useApiClient, useAppDispatch, useAppSelector } from 'core/hooks';
import { ZetkinEmailOrgPreference } from '../types';
import {
  myOrgPreferencesError,
  myOrgPreferencesLoad,
  myOrgPreferencesLoaded,
} from '../store';
import { serializeError } from 'utils/storeUtils/serializeError';
import { ZetkinOrganization } from 'utils/types/zetkin';
import { organizationLoaded } from 'features/organizations/store';

export default function useMyEmailOrgPreferences() {
  const apiClient = useApiClient();
  const dispatch = useAppDispatch();
  const myOrgPreferences = useAppSelector(
    (state) => state.emails.myOrgPreferenceList
  );

  return loadListIfNecessary(myOrgPreferences, dispatch, {
    actionOnError: (err) => myOrgPreferencesError(serializeError(err)),
    actionOnLoad: () => myOrgPreferencesLoad(),
    actionOnSuccess: (preferences) => myOrgPreferencesLoaded(preferences),
    loader: async () => {
      const response = await apiClient.getEnvelope<
        ZetkinEmailOrgPreference[],
        { organizations: Record<string, ZetkinOrganization> }
      >(`/api2/users/me/email_preferences`);
      Object.values(response.related.organizations).forEach((org) => {
        dispatch(organizationLoaded(org));
      });
      return response.data;
    },
  });
}

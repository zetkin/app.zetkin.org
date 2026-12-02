import { loadListIfNecessary } from 'core/caching/cacheUtils';
import { useApiClient, useAppDispatch, useAppSelector } from 'core/hooks';
import {
  ZetkinEmailChannel,
  ZetkinPersonEmailChannelPreference,
} from '../types';
import {
  channelLoaded,
  personChannelPreferencesError,
  personChannelPreferencesLoad,
  personChannelPreferencesLoaded,
} from '../store';
import { serializeError } from 'utils/storeUtils/serializeError';

export default function usePersonEmailChannelPreferences(
  orgId: number,
  personId: number
) {
  const apiClient = useApiClient();
  const dispatch = useAppDispatch();
  const preferences = useAppSelector(
    (state) => state.emails.channelPreferencesByPersonId[personId]
  );

  return loadListIfNecessary(preferences, dispatch, {
    actionOnError: (err) =>
      personChannelPreferencesError([personId, serializeError(err)]),
    actionOnLoad: () => personChannelPreferencesLoad(personId),
    actionOnSuccess: (preferences) =>
      personChannelPreferencesLoaded([personId, preferences]),
    loader: async () => {
      const response = await apiClient.getEnvelope<
        ZetkinPersonEmailChannelPreference[],
        { channels: Record<string, ZetkinEmailChannel> }
      >(`/api2/orgs/${orgId}/people/${personId}/email_preferences/channels`);
      Object.values(response.related.channels).forEach((channel) => {
        dispatch(channelLoaded(channel));
      });
      return response.data;
    },
  });
}

import { loadItemIfNecessary } from 'core/caching/cacheUtils';
import { useApiClient, useAppDispatch, useAppSelector } from 'core/hooks';
import { channelLoad, channelLoaded } from '../store';
import { ZetkinEmailChannel } from '../types';

export default function useEmailChannel(orgId: number, channelId: number) {
  const dispatch = useAppDispatch();
  const apiClient = useApiClient();
  const channelsById = useAppSelector((state) => state.emails.channelsById);
  const channelItem = channelsById[channelId];

  return loadItemIfNecessary(channelItem, dispatch, {
    actionOnLoad: () => channelLoad(channelId),
    actionOnSuccess: (data) => channelLoaded(data),
    loader: () =>
      apiClient.get<ZetkinEmailChannel>(
        `/api2/orgs/${orgId}/channels/${channelId}`
      ),
  });
}

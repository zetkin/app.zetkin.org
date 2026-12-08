import { loadListIfNecessary } from 'core/caching/cacheUtils';
import { fetchAllPaginated } from 'utils/fetchAllPaginated';
import { ZetkinEmailChannel } from '../types';
import { useApiClient, useAppDispatch, useAppSelector } from 'core/hooks';
import { channelsError, channelsLoad, channelsLoaded } from '../store';
import { serializeError } from 'utils/storeUtils/serializeError';

export default function useAllOrgEmailChannels(orgId: number) {
  const apiClient = useApiClient();
  const dispatch = useAppDispatch();
  const channelsList = useAppSelector((state) => state.emails.channelList);

  return loadListIfNecessary(channelsList, dispatch, {
    actionOnError: (e) => channelsError(serializeError(e)),
    actionOnLoad: () => channelsLoad(),
    actionOnSuccess: (data) => channelsLoaded(data),
    loader: () =>
      fetchAllPaginated(
        (page) =>
          apiClient.get<ZetkinEmailChannel[]>(
            `/api2/orgs/${orgId}/channels?show_recipient_only_channels=true&size=100&page=${page}`
          ),
        100
      ),
  });
}

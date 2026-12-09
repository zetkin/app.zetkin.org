import { loadListIfNecessary } from 'core/caching/cacheUtils';
import { IFuture } from 'core/caching/futures';
import { useApiClient, useAppDispatch, useAppSelector } from 'core/hooks';
import {
  activeChannelsError,
  activeChannelsLoad,
  activeChannelsLoaded,
} from '../store';
import { serializeError } from 'utils/storeUtils/serializeError';
import { ZetkinChannel } from 'features/emails/types';

/**
 * Receive all active (non-archived) channels the user can access in the organization.
 * @param orgId The organization id
 */
export default function useChannels(orgId: number): IFuture<ZetkinChannel[]> {
  const apiClient = useApiClient();
  const dispatch = useAppDispatch();
  const channelsList = useAppSelector(
    (state) => state.emails.activeChannelsList
  );

  return loadListIfNecessary(channelsList, dispatch, {
    actionOnError: (err) => activeChannelsError(serializeError(err)),
    actionOnLoad: () => activeChannelsLoad(),
    actionOnSuccess: (items) => activeChannelsLoaded(items),
    loader: () =>
      apiClient.get<ZetkinChannel[]>(
        `/api2/orgs/${orgId}/channels?archived_status=active`
      ),
  });
}

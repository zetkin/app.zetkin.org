import { emailCreate, emailCreated } from '../store';
import { useApiClient, useAppDispatch } from 'core/hooks';
import {
  ChannelSubscriptionFilterConfig,
  FILTER_TYPE,
  OPERATION,
} from 'features/smartSearch/components/types';
import {
  ZetkinEmail,
  ZetkinEmailPostBody,
  ZetkinQuery,
} from 'utils/types/zetkin';

interface UseCreateEmailReturn {
  createEmail: (body: ZetkinEmailPostBody) => Promise<ZetkinEmail>;
}

export default function useCreateEmail(orgId: number): UseCreateEmailReturn {
  const apiClient = useApiClient();
  const dispatch = useAppDispatch();

  const createEmail = async (body: ZetkinEmailPostBody) => {
    dispatch(emailCreate());
    const email = await apiClient.post<ZetkinEmail, ZetkinEmailPostBody>(
      `/api/orgs/${orgId}/emails`,
      body
    );

    if (body.config_id) {
      const filterConfig: ChannelSubscriptionFilterConfig = {
        channels: [body.config_id],
        condition: 'all',
        operator: 'subscribed',
      };

      await apiClient.patch<ZetkinQuery>(
        `/api/orgs/${orgId}/people/queries/${email.target.id}`,
        {
          filter_spec: [
            {
              config: filterConfig,
              op: OPERATION.ADD,
              type: FILTER_TYPE.CHANNEL_SUBSCRIPTION,
            },
          ],
        }
      );
    }
    dispatch(emailCreated(email));
    return email;
  };

  return { createEmail };
}

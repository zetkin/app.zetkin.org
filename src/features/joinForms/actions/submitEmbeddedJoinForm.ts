'use server';

import Iron from '@hapi/iron';
import { headers } from 'next/headers';

import BackendApiClient from 'core/api/client/BackendApiClient';
import { EmbeddedJoinFormData, EmbeddedJoinFormStatus } from '../types';

export default async function submitJoinForm(
  prevState: EmbeddedJoinFormStatus,
  inputFormData: FormData
): Promise<EmbeddedJoinFormStatus> {
  const headersList = headers();
  const headersEntries = headersList.entries();
  const headersObject = Object.fromEntries(headersEntries);
  const apiClient = new BackendApiClient(headersObject);

  const encrypted = inputFormData.get('__joinFormData')?.toString() || '';
  const joinFormInfo = (await Iron.unseal(
    encrypted,
    process.env.SESSION_PASSWORD || '',
    Iron.defaults
  )) as EmbeddedJoinFormData;

  const outputFormData: Record<string, string | null> = {};

  joinFormInfo.fields.forEach((field) => {
    const value = inputFormData.get(field.s)?.toString() || null;
    if (field.s == 'gender' && value == 'unspecified') {
      outputFormData[field.s] = null;
    } else {
      outputFormData[field.s] = value;
    }
  });

  const subscribedChannelIds = new Set(
    inputFormData
      .getAll('__channel_subscriptions')
      .map((value) => value.toString())
  );

  const channelSubscriptions = Object.fromEntries(
    (joinFormInfo.channels ?? []).map((channel) => [
      channel.channel_id.toString(),
      subscribedChannelIds.has(channel.channel_id.toString()),
    ])
  );

  try {
    await apiClient.post(
      `/api/orgs/${joinFormInfo.orgId}/join_forms/${joinFormInfo.formId}/submissions`,
      {
        channel_subscriptions: channelSubscriptions,
        form_data: outputFormData,
        submit_token: joinFormInfo.token,
      }
    );
  } catch (err) {
    return 'errorSubmitting';
  }

  return 'submitted';
}

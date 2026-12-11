import { FC, HTMLAttributes, useState } from 'react';
import {
  Autocomplete,
  Box,
  Checkbox,
  Chip,
  Divider,
  FormControlLabel,
  TextField,
} from '@mui/material';

import globalMessageIds from 'core/i18n/messageIds';
import messageIds from '../l10n/messageIds';
import { NATIVE_PERSON_FIELDS } from 'features/views/components/types';
import PaneHeader from 'utils/panes/PaneHeader';
import useChannels from 'features/emails/hooks/useChannels';
import useCustomFields from 'features/profile/hooks/useCustomFields';
import useDebounce from 'utils/hooks/useDebounce';
import useJoinForm from '../hooks/useJoinForm';
import useJoinFormMutations from '../hooks/useJoinFormMutations';
import { useMessages } from 'core/i18n';
import { ZetkinJoinFormChannel } from '../types';

type Props = {
  formId: number;
  orgId: number;
};

const JoinFormPane: FC<Props> = ({ orgId, formId }) => {
  const { data: joinForm } = useJoinForm(orgId, formId);
  const { updateForm } = useJoinFormMutations(orgId, formId);
  const updateFormDebounced = useDebounce(updateForm, 200);
  const messages = useMessages(messageIds);
  const globalMessages = useMessages(globalMessageIds);
  const customFields = useCustomFields(orgId);
  const channelsFuture = useChannels(orgId);
  const [localChannels, setLocalChannels] = useState<{
    channels: ZetkinJoinFormChannel[];
    formId: number;
  } | null>(null);

  const nativePersonFields = Object.values(NATIVE_PERSON_FIELDS).filter(
    (field) =>
      field !== NATIVE_PERSON_FIELDS.EXT_ID && field !== NATIVE_PERSON_FIELDS.ID
  );

  const writableCustomFields =
    customFields.data?.filter(
      (field) => field.organization.id == orgId || field.org_write == 'suborgs'
    ) ?? [];

  if (!joinForm) {
    return null;
  }

  const formChannels =
    localChannels?.formId === formId
      ? localChannels.channels
      : (joinForm.channels ?? []);
  const formFields = joinForm.fields;
  const requiresChannelSubscription = joinForm.requires_channel_subscription;

  function updateChannels(channels: ZetkinJoinFormChannel[]) {
    if (requiresChannelSubscription && channels.length === 0) {
      return;
    }

    setLocalChannels({ channels, formId });

    const needsEmailField =
      channels.length > 0 && !formFields.includes(NATIVE_PERSON_FIELDS.EMAIL);

    updateFormDebounced({
      channels: channels.map((channel) => ({
        channel_id: channel.channel_id,
      })),
      fields: needsEmailField
        ? [...formFields, NATIVE_PERSON_FIELDS.EMAIL]
        : undefined,
    });
  }

  function slugToLabel(slug: string): string {
    const isNativeField = nativePersonFields.some(
      (nativeSlug) => nativeSlug == slug
    );
    if (isNativeField) {
      const typedSlug = slug as (typeof nativePersonFields)[number];
      return globalMessages.personFields[typedSlug]();
    } else {
      const field = customFields.data?.find((field) => field.slug == slug);
      return field?.title ?? '';
    }
  }

  const channels = channelsFuture.data ?? [];
  const channelOptions = Array.from(
    new Set([
      ...channels.map((channel) => channel.id),
      ...formChannels.map((channel) => channel.channel_id),
    ])
  );
  const selectedChannelIds = formChannels.map((channel) => channel.channel_id);

  function channelLabel(channelId: number): string {
    const formChannel = formChannels.find(
      (channel) => channel.channel_id === channelId
    );

    if (formChannel?.title) {
      return formChannel.title;
    }

    const channel = channels.find((candidate) => candidate.id === channelId);

    if (!channel) {
      return messages.formPane.channels.unknownChannel({ id: channelId });
    }

    return channel.title ?? channel.sender_name;
  }

  return (
    <>
      <PaneHeader title={messages.formPane.title()} />
      <Box mb={2}>
        <TextField
          defaultValue={joinForm.title}
          fullWidth
          label={messages.formPane.labels.title()}
          onChange={(evt) => updateFormDebounced({ title: evt.target.value })}
        />
      </Box>
      <Box mb={1}>
        <TextField
          defaultValue={joinForm.description}
          fullWidth
          label={messages.formPane.labels.description()}
          onChange={(evt) =>
            updateFormDebounced({ description: evt.target.value })
          }
        />
      </Box>
      <Box mb={1}>
        <Autocomplete
          disableCloseOnSelect
          fullWidth
          getOptionDisabled={(option) => joinForm.fields.includes(option)}
          // This gets the label for selected options.
          getOptionLabel={slugToLabel}
          multiple
          onChange={(ev, values) => {
            if (values.length > 0) {
              updateFormDebounced({
                fields: values,
              });
            }
            if (values.length === 0) {
              updateFormDebounced({
                fields: ['first_name', 'last_name'],
              });
            } else {
              return;
            }
          }}
          options={[
            ...nativePersonFields,
            ...writableCustomFields.map((field) => field.slug),
          ]}
          renderInput={(params) => (
            <TextField
              {...params}
              placeholder={messages.formPane.labels.addField()}
            />
          )}
          renderOption={(props, option, { selected }) => {
            // Type assertion needed due to currently used version of mui/material missing key prop in renderOption.
            // This is fixed in later versions.
            // https://github.com/mui/material-ui/issues/39833
            const { key, ...optionProps } =
              props as HTMLAttributes<HTMLLIElement> & { key: string };
            return (
              <li key={key} {...optionProps}>
                <Checkbox checked={selected} />
                {/* This gets the label for options. */}
                {slugToLabel(option)}
              </li>
            );
          }}
          renderTags={(tagValue, getTagProps) =>
            tagValue.map((option, index) => {
              const { key, ...tagProps } = getTagProps({ index });
              return (
                <Chip
                  key={key}
                  label={slugToLabel(option)}
                  {...tagProps}
                  disabled={
                    ((joinForm.requires_email_verification ||
                      formChannels.length > 0) &&
                      option === NATIVE_PERSON_FIELDS.EMAIL) ||
                    option === NATIVE_PERSON_FIELDS.FIRST_NAME ||
                    option === NATIVE_PERSON_FIELDS.LAST_NAME
                  }
                />
              );
            })
          }
          value={joinForm.fields}
        />
      </Box>
      <Box mb={1}>
        <Autocomplete
          disableCloseOnSelect
          fullWidth
          getOptionLabel={channelLabel}
          multiple
          onChange={(ev, values) =>
            updateChannels(
              values.map((id) => ({
                channel_id: id,
                description: null,
                title: null,
              }))
            )
          }
          options={channelOptions}
          renderInput={(params) => (
            <TextField
              {...params}
              helperText={
                channelOptions.length === 0
                  ? messages.formPane.channels.empty()
                  : requiresChannelSubscription && formChannels.length === 1
                    ? messages.formPane.channels.requiredHelperText()
                    : undefined
              }
              label={messages.formPane.channels.selectLabel()}
            />
          )}
          renderTags={(tagValue, getTagProps) =>
            tagValue.map((option, index) => {
              const { key, ...tagProps } = getTagProps({ index });

              return (
                <Chip
                  key={key}
                  label={channelLabel(option)}
                  {...tagProps}
                  onDelete={
                    requiresChannelSubscription && tagValue.length === 1
                      ? undefined
                      : tagProps.onDelete
                  }
                />
              );
            })
          }
          value={selectedChannelIds}
        />
      </Box>
      <Box mb={1}>
        <FormControlLabel
          control={
            <Checkbox
              checked={requiresChannelSubscription}
              disabled={formChannels.length === 0}
              onChange={(evt) =>
                updateFormDebounced({
                  requires_channel_subscription: evt.target.checked,
                })
              }
            />
          }
          label={messages.formPane.labels.requireChannelSubscription()}
        />
      </Box>
      <Divider sx={{ my: 2 }} />
      <Box mb={1}>
        <FormControlLabel
          control={
            <Checkbox
              checked={joinForm.requires_email_verification}
              onChange={(evt) =>
                updateFormDebounced({
                  fields:
                    evt.target.checked &&
                    !joinForm?.fields.includes(NATIVE_PERSON_FIELDS.EMAIL)
                      ? [
                          ...(joinForm?.fields ?? []),
                          NATIVE_PERSON_FIELDS.EMAIL,
                        ]
                      : undefined,
                  requires_email_verification: evt.target.checked,
                })
              }
            />
          }
          label={messages.formPane.labels.requireEmailVerification()}
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={joinForm.org_access == 'suborgs'}
              onChange={(evt) =>
                updateFormDebounced({
                  org_access: evt.target.checked ? 'suborgs' : 'sameorg',
                })
              }
            />
          }
          label={messages.formPane.labels.shareWithSuborgs()}
        />
      </Box>
    </>
  );
};

export default JoinFormPane;

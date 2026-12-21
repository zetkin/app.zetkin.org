import { FC, HTMLAttributes } from 'react';
import {
  Autocomplete,
  Box,
  Checkbox,
  Chip,
  Divider,
  FormControlLabel,
  Stack,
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
  const channels = useChannels(orgId).data || [];
  const publicChannels = channels.filter(
    (channel) => channel.published_status === 'public'
  );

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

  const formFields = joinForm.fields;
  const requiresChannelSubscription = joinForm.requires_channel_subscription;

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

  return (
    <>
      <PaneHeader title={messages.formPane.title()} />
      <Stack gap={2}>
        <Box>
          <TextField
            defaultValue={joinForm.title}
            fullWidth
            label={messages.formPane.labels.title()}
            onChange={(evt) => updateFormDebounced({ title: evt.target.value })}
          />
        </Box>
        <Box>
          <TextField
            defaultValue={joinForm.description}
            fullWidth
            label={messages.formPane.labels.description()}
            onChange={(evt) =>
              updateFormDebounced({ description: evt.target.value })
            }
          />
        </Box>
        <Box>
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
                        joinForm.channels.length > 0) &&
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
        <Box>
          <Autocomplete
            disableCloseOnSelect
            fullWidth
            getOptionLabel={(channel) => {
              return channel.title || messages.formPane.channels.untitled();
            }}
            multiple
            onChange={(ev, values) => {
              const joinformChannels = values;

              if (
                requiresChannelSubscription &&
                joinformChannels.length === 0
              ) {
                return;
              }

              const needsEmailField =
                joinformChannels.length > 0 &&
                !formFields.includes(NATIVE_PERSON_FIELDS.EMAIL);

              updateFormDebounced({
                channels: Array.from(
                  new Set(
                    joinformChannels.map((channel) => ({
                      channel_id: channel.channel_id,
                    }))
                  )
                ),
                fields: needsEmailField
                  ? [...formFields, NATIVE_PERSON_FIELDS.EMAIL]
                  : undefined,
              });
            }}
            options={publicChannels.map((channel) => ({
              channel_id: channel.id,
              description: channel.description,
              title: channel.title,
            }))}
            renderInput={(params) => {
              let helperText = '';
              if (publicChannels.length === 0) {
                helperText = messages.formPane.channels.empty();
              } else if (
                requiresChannelSubscription &&
                joinForm.channels.length === 1
              ) {
                helperText = messages.formPane.channels.requiredHelperText();
              }

              return (
                <TextField
                  {...params}
                  helperText={helperText}
                  label={messages.formPane.channels.selectLabel()}
                />
              );
            }}
            renderTags={(tagValue, getTagProps) =>
              tagValue.map((option, index) => {
                const { key, ...tagProps } = getTagProps({ index });

                const channel = publicChannels.find(
                  (channel) => channel.id === option.channel_id
                );
                return (
                  <Chip
                    key={key}
                    label={
                      channel?.title || messages.formPane.channels.untitled()
                    }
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
            value={joinForm.channels}
          />
        </Box>
        <Box>
          <FormControlLabel
            control={
              <Checkbox
                checked={requiresChannelSubscription}
                disabled={
                  joinForm.channels.length === 0 && !requiresChannelSubscription
                }
                onChange={(evt) =>
                  updateFormDebounced({
                    requires_channel_subscription: evt.target.checked,
                  })
                }
              />
            }
            label={messages.formPane.labels.subscriptionRequiredlLabel()}
          />
        </Box>
        <Divider />
        <Box>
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
      </Stack>
    </>
  );
};

export default JoinFormPane;

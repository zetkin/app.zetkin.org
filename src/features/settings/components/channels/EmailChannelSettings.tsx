import { FC, Fragment, useContext, useEffect, useState } from 'react';
import {
  Box,
  Button,
  Divider,
  Skeleton,
  Stack,
  ThemeProvider,
  Typography,
} from '@mui/material';
import isEmail from 'validator/lib/isEmail';
import { Archive } from '@mui/icons-material';

import useCreateEmailChannel from 'features/emails/hooks/useCreateChannel';
import { Msg, useMessages } from 'core/i18n';
import useChannels from 'features/emails/hooks/useChannels';
import messageIds from 'features/settings/l10n/messageIds';
import ZUISnackbarContext from 'zui/ZUISnackbarContext';
import ZUIFuture from 'zui/ZUIFuture';
import ZUIDialog from 'zui/ZUIDialog';
import ZUITextField from 'zui/components/ZUITextField';
import ZUIAlert from 'zui/components/ZUIAlert';
import ZUIButton from 'zui/components/ZUIButton';
import theme from 'zui/theme';
import useUpdateChannel from 'features/emails/hooks/useUpdateChannel';
import {
  ZetkinChannelPublishedStatus,
  zetkinChannelPublishedStatuses,
} from 'features/emails/types';
import ZUIRadioGroup from 'zui/components/ZUIRadioGroup';
import ZUIText from 'zui/components/ZUIText';

const EmailChannelSettings: FC<{ orgId: number }> = ({ orgId }) => {
  const messages = useMessages(messageIds);
  const channelsFuture = useChannels(orgId);
  const createChannel = useCreateEmailChannel(orgId);
  const updateChannel = useUpdateChannel(orgId);

  const [channelTitle, setChannelTitle] = useState('');
  const [channelDescription, setChannelDescription] = useState('');
  const [channelVisibility, setChannelVisibility] =
    useState<ZetkinChannelPublishedStatus>('public');
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [emailValidationError, setEmailValidationError] = useState(false);
  const { showSnackbar } = useContext(ZUISnackbarContext);
  const [loading, setLoading] = useState(false);
  const [errorSubmitting, setErrorSubmitting] = useState(false);
  const [errorArchiving, setErrorArchiving] = useState(false);

  const [createChannelDialogOpen, setCreateChannelDialogOpen] = useState(false);
  const [updateChannelDialogOpenFor, setUpdateChannelDialogOpenFor] = useState<
    null | number
  >(null);
  const [archiveChannelDialogOpen, setArchiveChannelDialogOpen] =
    useState(false);

  const closeArchiveDialog = () => {
    setArchiveChannelDialogOpen(false);
  };

  const closeDialog = () => {
    setCreateChannelDialogOpen(false);
    setUpdateChannelDialogOpenFor(null);
    setArchiveChannelDialogOpen(false);
    setSenderEmail('');
    setEmailValidationError(false);
    setSenderName('');
    setErrorSubmitting(false);
    setErrorArchiving(false);
    setChannelVisibility('public');
    setChannelTitle('');
    setChannelDescription('');
  };

  // Reset error state when retrying to type email
  useEffect(() => {
    if (emailValidationError) {
      setEmailValidationError(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [senderEmail]);

  const formIsIncomplete =
    !senderName.trim().length ||
    !senderEmail.trim().length ||
    !channelTitle.trim().length;

  return (
    <>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Box
          sx={{
            alignItems: 'center',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <Typography variant="h4">
            <Msg id={messageIds.email.channels.overview.title} />
          </Typography>
          <Button
            onClick={() => setCreateChannelDialogOpen(true)}
            variant="outlined"
          >
            <Msg id={messageIds.email.channels.addChannel} />
          </Button>
        </Box>
        <Typography>
          <Msg id={messageIds.email.channels.overview.description} />
        </Typography>
        <ZUIFuture
          future={channelsFuture}
          skeleton={<Skeleton height={200} variant="rounded" />}
        >
          {(channels) => (
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <Box
                sx={(theme) => ({
                  backgroundColor: theme.palette.common.white,
                  border: `1px solid ${theme.palette.grey[300]}`,
                  borderRadius: 1,
                })}
              >
                <Box sx={{ display: 'flex', padding: 2 }}>
                  <Typography sx={{ flex: 1 }} variant="h5">
                    <Msg id={messageIds.email.channels.list.headers.title} />
                  </Typography>
                  <Typography sx={{ flex: 1 }} variant="h5">
                    <Msg id={messageIds.email.channels.list.headers.name} />
                  </Typography>
                  <Typography sx={{ flex: 1 }} variant="h5">
                    <Msg id={messageIds.email.channels.list.headers.email} />
                  </Typography>
                  <Typography sx={{ flex: 1 }} variant="h5">
                    <Msg
                      id={messageIds.email.channels.list.headers.visibility}
                    />
                  </Typography>
                  <Box sx={{ flex: 0.5 }} />
                </Box>
                <Divider />
                {channels.map((channel) => (
                  <Fragment key={channel.id}>
                    <Box sx={{ display: 'flex', padding: 2 }}>
                      <Typography
                        sx={{
                          alignItems: 'center',
                          display: 'flex',
                          flex: 1,
                        }}
                      >
                        {channel.title ??
                          messages.email.channels.list.untitledChannel()}
                      </Typography>
                      <Typography
                        sx={{
                          alignItems: 'center',
                          display: 'flex',
                          flex: 1,
                        }}
                      >
                        {channel.sender_name}
                      </Typography>
                      <Typography
                        sx={{
                          alignItems: 'center',
                          display: 'flex',
                          flex: 1,
                        }}
                      >
                        {channel.sender_email}
                      </Typography>
                      <Typography
                        sx={{
                          alignItems: 'center',
                          display: 'flex',
                          flex: 1,
                        }}
                      >
                        <Msg
                          id={
                            messageIds.email.channels.visibilityLabel[
                              channel.published_status
                            ]
                          }
                        />
                      </Typography>
                      <Box sx={{ flex: 0.5 }}>
                        <Button
                          onClick={() => {
                            setSenderEmail(channel.sender_email);
                            setEmailValidationError(false);
                            setSenderName(channel.sender_name);
                            setErrorSubmitting(false);
                            setUpdateChannelDialogOpenFor(channel.id);
                            setChannelVisibility(channel.published_status);
                            setChannelTitle(channel.title ?? '');
                            setChannelDescription(channel.description ?? '');
                          }}
                          variant="outlined"
                        >
                          <Msg id={messageIds.email.channels.list.edit} />
                        </Button>
                      </Box>
                    </Box>
                    <Divider />
                  </Fragment>
                ))}
              </Box>
            </Box>
          )}
        </ZUIFuture>
      </Box>
      <ThemeProvider theme={theme}>
        <ZUIDialog
          onClose={closeDialog}
          open={createChannelDialogOpen}
          title={messages.email.channels.createDialog.title()}
        >
          <form
            onSubmit={async (ev) => {
              ev.preventDefault();

              setErrorSubmitting(false);

              if (!isEmail(senderEmail)) {
                setEmailValidationError(true);
                return;
              }

              try {
                setLoading(true);
                await createChannel({
                  description: channelDescription,
                  domain: senderEmail.split('@')[1],
                  published_status: channelVisibility,
                  sender_email: senderEmail,
                  sender_name: senderName,
                  title: channelTitle,
                });
                closeDialog();
                showSnackbar(
                  'success',
                  messages.email.channels.createDialog.createSuccessMessage({
                    title: channelTitle,
                  })
                );
              } catch {
                setErrorSubmitting(true);
              } finally {
                setLoading(false);
              }
            }}
          >
            <Stack sx={{ gap: 2, pt: 1 }}>
              <ZUIRadioGroup
                label={messages.email.channels.updateDialog.channelVisibilityLabel()}
                onChange={setChannelVisibility}
                options={zetkinChannelPublishedStatuses.map((value) => ({
                  label: messages.email.channels.visibilityLabel[value](),
                  value: value,
                }))}
                orientation="horizontal"
                value={channelVisibility}
              />
              <ZUITextField
                label={messages.email.channels.createDialog.channelTitleLabel()}
                onChange={setChannelTitle}
                required={true}
                value={channelTitle}
              />
              <ZUITextField
                label={messages.email.channels.createDialog.channelDescriptionLabel()}
                multiline={true}
                onChange={setChannelDescription}
                value={channelDescription}
              />
              <ZUITextField
                label={messages.email.channels.createDialog.senderInputLabel()}
                onChange={setSenderName}
                required={true}
                value={senderName}
              />
              <ZUITextField
                error={emailValidationError}
                helperText={
                  emailValidationError
                    ? messages.email.channels.createDialog.emailErrorMessage()
                    : undefined
                }
                label={messages.email.channels.createDialog.emailInputLabel()}
                onChange={setSenderEmail}
                required={true}
                value={senderEmail}
              />
              {errorSubmitting && (
                <ZUIAlert
                  severity={'error'}
                  title={messages.email.channels.createDialog.createErrorMessage()}
                />
              )}
              <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                <ZUIButton
                  label={messages.email.channels.createDialog.cancelButton()}
                  onClick={closeDialog}
                />
                <ZUIButton
                  actionType="submit"
                  disabled={formIsIncomplete}
                  isLoading={loading}
                  label={messages.email.channels.createDialog.createButton()}
                  variant="primary"
                />
              </Box>
            </Stack>
          </form>
        </ZUIDialog>

        <ZUIDialog
          onClose={closeDialog}
          open={typeof updateChannelDialogOpenFor === 'number'}
          title={messages.email.channels.updateDialog.title()}
        >
          <form
            onSubmit={async (ev) => {
              ev.preventDefault();

              if (typeof updateChannelDialogOpenFor !== 'number') {
                setErrorSubmitting(true);
                return;
              }

              setErrorSubmitting(false);

              if (!isEmail(senderEmail)) {
                setEmailValidationError(true);
                return;
              }

              try {
                setLoading(true);
                await updateChannel(updateChannelDialogOpenFor, {
                  description: channelDescription,
                  published_status: channelVisibility,
                  sender_name: senderName,
                  title: channelTitle,
                });
                closeDialog();
                showSnackbar(
                  'success',
                  messages.email.channels.updateDialog.updateSuccessMessage({
                    title: channelTitle,
                  })
                );
              } catch {
                setErrorSubmitting(true);
              } finally {
                setLoading(false);
              }
            }}
          >
            <Stack sx={{ gap: 2, pt: 1 }}>
              <ZUIRadioGroup
                label={messages.email.channels.updateDialog.channelVisibilityLabel()}
                onChange={setChannelVisibility}
                options={zetkinChannelPublishedStatuses.map((value) => ({
                  label: messages.email.channels.visibilityLabel[value](),
                  value: value,
                }))}
                orientation="horizontal"
                value={channelVisibility}
              />
              <ZUITextField
                label={messages.email.channels.updateDialog.channelTitleLabel()}
                onChange={setChannelTitle}
                required={true}
                value={channelTitle}
              />
              <ZUITextField
                label={messages.email.channels.updateDialog.channelDescriptionLabel()}
                multiline={true}
                onChange={setChannelDescription}
                value={channelDescription}
              />
              <ZUITextField
                label={messages.email.channels.updateDialog.senderInputLabel()}
                onChange={setSenderName}
                required={true}
                value={senderName}
              />
              <ZUITextField
                disabled={true}
                label={messages.email.channels.updateDialog.emailInputLabel()}
                value={senderEmail}
              />
              {errorSubmitting && (
                <ZUIAlert
                  severity={'error'}
                  title={messages.email.channels.updateDialog.updateErrorMessage()}
                />
              )}
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <ZUIButton
                  label={messages.email.channels.updateDialog.archiveButton()}
                  onClick={() => setArchiveChannelDialogOpen(true)}
                  startIcon={Archive}
                  variant="destructive"
                />
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <ZUIButton
                    label={messages.email.channels.updateDialog.cancelButton()}
                    onClick={closeDialog}
                  />
                  <ZUIButton
                    actionType="submit"
                    disabled={formIsIncomplete}
                    isLoading={loading}
                    label={messages.email.channels.updateDialog.saveButton()}
                    variant="primary"
                  />
                </Box>
              </Box>
            </Stack>
          </form>
        </ZUIDialog>
        <ZUIDialog
          onClose={closeArchiveDialog}
          open={archiveChannelDialogOpen}
          title={messages.email.channels.archiveDialog.title()}
        >
          <ZUIText>
            <Msg id={messageIds.email.channels.archiveDialog.description} />
          </ZUIText>
          {errorArchiving && (
            <ZUIAlert
              severity={'error'}
              title={messages.email.channels.archiveDialog.archiveErrorMessage()}
            />
          )}
          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
            <ZUIButton
              label={messages.email.channels.archiveDialog.cancelButton()}
              onClick={closeArchiveDialog}
            />
            <ZUIButton
              isLoading={loading}
              label={messages.email.channels.archiveDialog.archiveButton()}
              onClick={async (ev) => {
                ev.preventDefault();

                if (typeof updateChannelDialogOpenFor !== 'number') {
                  setErrorArchiving(true);
                  return;
                }

                setErrorArchiving(false);

                try {
                  setLoading(true);
                  await updateChannel(updateChannelDialogOpenFor, {
                    archived_status: 'archived',
                  });
                  closeDialog();
                  showSnackbar(
                    'success',
                    messages.email.channels.archiveDialog.archiveSuccessMessage(
                      {
                        title: channelTitle,
                      }
                    )
                  );
                } catch {
                  setErrorArchiving(true);
                } finally {
                  setLoading(false);
                }
              }}
              variant="destructive"
            />
          </Box>
        </ZUIDialog>
      </ThemeProvider>
    </>
  );
};

export default EmailChannelSettings;

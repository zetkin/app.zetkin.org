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

import ZUIModal from 'zui/components/ZUIModal';
import useCreateEmailChannel from 'features/emails/hooks/useCreateChannel';
import { Msg, useMessages } from 'core/i18n';
import useChannels from 'features/emails/hooks/useChannels';
import messageIds from 'features/settings/l10n/messageIds';
import ZUISnackbarContext from 'zui/ZUISnackbarContext';
import ZUIFuture from 'zui/ZUIFuture';
import ZUITextField from 'zui/components/ZUITextField';
import ZUIAlert from 'zui/components/ZUIAlert';
import ZUIButton from 'zui/components/ZUIButton';
import theme from 'zui/theme';
import useUpdateChannel from 'features/emails/hooks/useUpdateChannel';
import ZUIText from 'zui/components/ZUIText';
import ZUICheckbox from 'zui/components/ZUICheckbox';

const EmailChannelSettings: FC<{ orgId: number }> = ({ orgId }) => {
  const messages = useMessages(messageIds);
  const channelsFuture = useChannels(orgId);
  const createChannel = useCreateEmailChannel(orgId);
  const updateChannel = useUpdateChannel(orgId);

  const [channelTitle, setChannelTitle] = useState('');
  const [channelDescription, setChannelDescription] = useState('');
  const [channelPublic, setChannelPublic] = useState(true);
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
    setChannelPublic(true);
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
                            setChannelPublic(
                              channel.published_status === 'public'
                            );
                            setChannelTitle(channel.title ?? '');
                            setChannelDescription(channel.description ?? '');
                          }}
                          variant="text"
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
        <ZUIModal
          onClose={closeDialog}
          open={createChannelDialogOpen}
          size="medium"
          title={messages.email.channels.dialogs.createDialog.title()}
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
                  published_status: channelPublic ? 'public' : 'recipient_only',
                  sender_email: senderEmail,
                  sender_name: senderName,
                  title: channelTitle,
                });
                closeDialog();
                showSnackbar(
                  'success',
                  messages.email.channels.dialogs.createDialog.createSuccessMessage(
                    {
                      title: channelTitle,
                    }
                  )
                );
              } catch {
                setErrorSubmitting(true);
              } finally {
                setLoading(false);
              }
            }}
            style={{ width: '100%' }}
          >
            <Stack sx={{ gap: 2, pt: 2 }}>
              <ZUITextField
                label={messages.email.channels.dialogs.channelTitleLabel()}
                onChange={setChannelTitle}
                required={true}
                value={channelTitle}
              />
              <ZUITextField
                label={messages.email.channels.dialogs.channelDescriptionLabel()}
                multiline={true}
                onChange={setChannelDescription}
                value={channelDescription}
              />
              <ZUITextField
                helperText={messages.email.channels.dialogs.senderInputDescription()}
                label={messages.email.channels.dialogs.senderInputLabel()}
                onChange={setSenderName}
                required={true}
                value={senderName}
              />
              <ZUITextField
                error={emailValidationError}
                helperText={messages.email.channels.dialogs.emailInputDescription()}
                label={messages.email.channels.dialogs.emailInputLabel()}
                onChange={setSenderEmail}
                required={true}
                value={senderEmail}
              />
              <Box>
                <ZUICheckbox
                  checked={channelPublic}
                  label={messages.email.channels.dialogs.channelVisibilityLabel()}
                  onChange={setChannelPublic}
                />
                <ZUIText variant="bodySmRegular">
                  <Msg
                    id={
                      messageIds.email.channels.dialogs
                        .channelVisibilityDescription
                    }
                  />
                </ZUIText>
              </Box>
              {errorSubmitting && (
                <ZUIAlert
                  severity={'error'}
                  title={messages.email.channels.dialogs.createDialog.createErrorMessage()}
                />
              )}
              {emailValidationError && (
                <ZUIAlert
                  severity={'error'}
                  title={messages.email.channels.dialogs.emailErrorMessage()}
                />
              )}
              <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                <ZUIButton
                  label={messages.email.channels.dialogs.cancelButton()}
                  onClick={closeDialog}
                  variant="secondary"
                />
                <ZUIButton
                  actionType="submit"
                  disabled={formIsIncomplete}
                  isLoading={loading}
                  label={messages.email.channels.dialogs.createDialog.createButton()}
                  variant="primary"
                />
              </Box>
            </Stack>
          </form>
        </ZUIModal>

        <ZUIModal
          onClose={closeDialog}
          open={typeof updateChannelDialogOpenFor === 'number'}
          size="medium"
          title={messages.email.channels.dialogs.updateDialog.title()}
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
                  published_status: channelPublic ? 'public' : 'recipient_only',
                  sender_name: senderName,
                  title: channelTitle,
                });
                closeDialog();
                showSnackbar(
                  'success',
                  messages.email.channels.dialogs.updateDialog.updateSuccessMessage(
                    {
                      title: channelTitle,
                    }
                  )
                );
              } catch {
                setErrorSubmitting(true);
              } finally {
                setLoading(false);
              }
            }}
            style={{ width: '100%' }}
          >
            <Stack sx={{ gap: 2, pt: 2 }}>
              <ZUITextField
                label={messages.email.channels.dialogs.channelTitleLabel()}
                onChange={setChannelTitle}
                required={true}
                value={channelTitle}
              />
              <ZUITextField
                label={messages.email.channels.dialogs.channelDescriptionLabel()}
                multiline={true}
                onChange={setChannelDescription}
                value={channelDescription}
              />
              <ZUITextField
                helperText={messages.email.channels.dialogs.senderInputDescription()}
                label={messages.email.channels.dialogs.senderInputLabel()}
                onChange={setSenderName}
                required={true}
                value={senderName}
              />
              <ZUITextField
                disabled={true}
                helperText={messages.email.channels.dialogs.emailInputDescription()}
                label={messages.email.channels.dialogs.emailInputLabel()}
                value={senderEmail}
              />
              <Box>
                <ZUICheckbox
                  checked={channelPublic}
                  label={messages.email.channels.dialogs.channelVisibilityLabel()}
                  onChange={setChannelPublic}
                />
                <ZUIText variant="bodySmRegular">
                  <Msg
                    id={
                      messageIds.email.channels.dialogs
                        .channelVisibilityDescription
                    }
                  />
                </ZUIText>
              </Box>
              {errorSubmitting && (
                <ZUIAlert
                  severity={'error'}
                  title={messages.email.channels.dialogs.updateDialog.updateErrorMessage()}
                />
              )}
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <ZUIButton
                  label={messages.email.channels.dialogs.archiveButton()}
                  onClick={() => setArchiveChannelDialogOpen(true)}
                  startIcon={Archive}
                  variant="destructive"
                />
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <ZUIButton
                    label={messages.email.channels.dialogs.cancelButton()}
                    onClick={closeDialog}
                    variant="secondary"
                  />
                  <ZUIButton
                    actionType="submit"
                    disabled={formIsIncomplete}
                    isLoading={loading}
                    label={messages.email.channels.dialogs.updateDialog.saveButton()}
                    variant="primary"
                  />
                </Box>
              </Box>
            </Stack>
          </form>
        </ZUIModal>
        <ZUIModal
          onClose={closeArchiveDialog}
          open={archiveChannelDialogOpen}
          primaryButton={{
            isLoading: loading,
            label: messages.email.channels.dialogs.archiveButton(),
            onClick: async () => {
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
                  messages.email.channels.dialogs.archiveDialog.archiveSuccessMessage(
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
            },
            variant: 'destructive',
          }}
          secondaryButton={{
            label: messages.email.channels.dialogs.cancelButton(),
            onClick: closeArchiveDialog,
          }}
          size="small"
          title={messages.email.channels.dialogs.archiveDialog.title()}
        >
          <Stack sx={{ gap: 2, pt: 2 }}>
            <ZUIText>
              <Msg
                id={messageIds.email.channels.dialogs.archiveDialog.description}
              />
            </ZUIText>
            {errorArchiving && (
              <ZUIAlert
                severity={'error'}
                title={messages.email.channels.dialogs.archiveDialog.archiveErrorMessage()}
              />
            )}
          </Stack>
        </ZUIModal>
      </ThemeProvider>
    </>
  );
};

export default EmailChannelSettings;

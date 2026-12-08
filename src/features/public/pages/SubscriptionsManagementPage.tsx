'use client';

import { Box, List, ListItem, ListItemText } from '@mui/material';
import {
  EmailOutlined,
  MarkEmailReadOutlined,
  Notifications,
  VolumeOff,
} from '@mui/icons-material';
import { FC, useState } from 'react';

import { ZetkinOrganization } from 'utils/types/zetkin';
import ZUISection from 'zui/components/ZUISection';
import ZUIText from 'zui/components/ZUIText';
import ZUIOrgLogoAvatar from 'zui/components/ZUIOrgLogoAvatar';
import ZUIAlert from 'zui/components/ZUIAlert';
import ZUIButton from 'zui/components/ZUIButton';
import { useMessages } from 'core/i18n';
import useAllOrgEmailChannels from 'features/emails/hooks/useAllOrgEmailChannels';
import usePersonOrgEmailPreferencesMutations from 'features/emails/hooks/usePersonEmailPreferencesMutations';
import EmailChannelList from 'features/profile/components/EmailChannelList';
import useMembership from 'features/organizations/hooks/useMembership';
import usePersonEmailChannelPreferencesMutations from 'features/emails/hooks/usePersonEmailChannelPreferencesMutations';
import ZUIFutures from 'zui/ZUIFutures';
import ZUIFuture from 'zui/ZUIFuture';
import messageIds from '../l10n/messageIds';
import mockPerson from 'utils/testing/mocks/mockPerson';
import { ZetkinPersonEmailChannelPreference } from 'features/emails/types';
import ZUIIcon from 'zui/components/ZUIIcon';
import ZUIDivider from 'zui/components/ZUIDivider';

type Props = {
  organization: ZetkinOrganization;
};

const SubscriptionsManagementPage: FC<Props> = ({ organization }) => {
  const membershipFuture = useMembership(organization.id);

  return (
    <ZUIFuture future={membershipFuture}>
      {(membership) => {
        if (!membership) {
          //TODO: Some kind of error message?
          return null;
        }

        return <Page organization={organization} />;
      }}
    </ZUIFuture>
  );
};

const Page: FC<{
  organization: ZetkinOrganization;
}> = ({ organization }) => {
  const messages = useMessages(messageIds);
  const allOrgChannelsFuture = useAllOrgEmailChannels(organization.id);
  const toggleOrgMuted = usePersonOrgEmailPreferencesMutations(
    organization.id,
    2
  );
  const updatePreferenceStatus = usePersonEmailChannelPreferencesMutations(
    organization.id,
    2
  );

  const person = mockPerson();

  const [isLoadingOrgMuteStatus, setIsLoadingOrgMuteStatus] = useState(false);

  const orgPreferences = {
    org_muted: null,
    org_muted_by_user_id: null,
    org_status: 'unmuted',
  };

  const channelPreferences: ZetkinPersonEmailChannelPreference[] = [
    {
      channel_id: 12,
      last_received: null,
      muted: null,
      muted_by_user_id: null,
      status: 'subscribed',
      subscribed: 'sdsdfsdf',
      subscribed_by_user_id: 34,
    },
    {
      channel_id: 145,
      last_received: 'werwer',
      muted: 'ww9rirewi',
      muted_by_user_id: 23,
      status: 'channel_muted',
      subscribed: 'sdsdfsdf',
      subscribed_by_user_id: 34,
    },
  ];

  return (
    <Box
      sx={{
        alignItems: 'center',
        bgcolor: 'white',
        display: 'flex',
        justifyContent: 'center',
        minHeight: '100vh',
      }}
    >
      <Box sx={{ maxWidth: 1200, p: 3, width: '100%' }}>
        <Box
          sx={{
            alignItems: 'center',
            display: 'flex',
            gap: 1,
            mb: 2,
            px: '1.25rem',
          }}
        >
          <ZUIOrgLogoAvatar orgId={organization.id} />
          <ZUIText variant="bodyMdSemiBold">{organization.title}</ZUIText>
        </Box>
        <ZUIFutures
          futures={{
            allOrgChannels: allOrgChannelsFuture,
          }}
        >
          {({ data: { allOrgChannels } }) => {
            const orgMuted = orgPreferences.org_status === 'muted';
            const hasChannels = channelPreferences.length > 0;

            if (orgMuted) {
              return (
                <ZUISection
                  renderContent={() => (
                    <ZUIAlert
                      button={{
                        label:
                          messages.subscriptionManagement.orgMuted.button(),
                        onClick: async () => {
                          setIsLoadingOrgMuteStatus(true);
                          try {
                            await toggleOrgMuted(false);
                          } catch {
                            //TODO: Display error message?
                          } finally {
                            setIsLoadingOrgMuteStatus(false);
                          }
                        },
                        startIcon: MarkEmailReadOutlined,
                      }}
                      description={messages.subscriptionManagement.orgMuted.description(
                        {
                          orgName: organization.title,
                        }
                      )}
                      severity="info"
                      title={messages.subscriptionManagement.orgMuted.title({
                        orgName: organization.title,
                      })}
                    />
                  )}
                  title={messages.subscriptionManagement.title()}
                />
              );
            }

            return (
              <ZUISection
                renderContent={() => (
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Box
                      sx={{
                        display: 'flex',
                        flex: 1,
                        flexDirection: 'column',
                        gap: 2,
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 1,
                        }}
                      >
                        <ZUIText variant="headingSm">
                          {messages.subscriptionManagement.channels.title()}
                        </ZUIText>
                        {hasChannels && (
                          <ZUIText color="secondary">
                            {messages.subscriptionManagement.channels.description()}
                          </ZUIText>
                        )}
                        {!hasChannels && (
                          <ZUIText color="secondary">
                            {messages.subscriptionManagement.channels.empty()}
                          </ZUIText>
                        )}
                      </Box>
                      <EmailChannelList
                        onToggleChannelMuted={(channelId, status) =>
                          updatePreferenceStatus(channelId, status)
                        }
                        orgId={organization.id}
                        preferences={channelPreferences}
                      />
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 2,
                        }}
                      >
                        <ZUIText variant="headingSm">
                          {messages.subscriptionManagement.muteAll.title()}
                        </ZUIText>
                        <ZUIText color="secondary">
                          {messages.subscriptionManagement.muteAll.description()}
                        </ZUIText>
                        <Box
                          sx={{ display: 'flex', justifyContent: 'flex-end' }}
                        >
                          <ZUIButton
                            isLoading={isLoadingOrgMuteStatus}
                            label={messages.subscriptionManagement.muteAll.button()}
                            onClick={async () => {
                              setIsLoadingOrgMuteStatus(true);
                              try {
                                await toggleOrgMuted(true);
                              } catch {
                                //TODO: Display error message?
                              } finally {
                                setIsLoadingOrgMuteStatus(false);
                              }
                            }}
                            startIcon={VolumeOff}
                            variant="secondary"
                          />
                        </Box>
                      </Box>
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        flex: 1,

                        flexDirection: 'column',
                        gap: 1,
                      }}
                    >
                      <Box>
                        <Box sx={{ paddingY: 1 }}>
                          <ZUIText variant="headingSm">
                            {messages.subscriptionManagement.subscriptions.title()}
                          </ZUIText>
                          <ZUIText color="secondary">
                            {messages.subscriptionManagement.subscriptions.description()}
                          </ZUIText>
                        </Box>
                        <ZUIDivider />
                        <List sx={{ paddingY: 0 }}>
                          {[
                            ...allOrgChannels,
                            ...allOrgChannels,
                            ...allOrgChannels,
                          ].map((channel) => (
                            <ListItem
                              key={channel.id}
                              divider
                              sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                paddingLeft: 0,
                                paddingY: 1,
                              }}
                            >
                              <Box
                                sx={{
                                  alignItems: 'center',
                                  display: 'flex',
                                  flex: 1,
                                  gap: 1,
                                  width: '100%',
                                }}
                              >
                                <ZUIIcon color="primary" icon={EmailOutlined} />
                                <ListItemText
                                  primary={
                                    <ZUIText variant="bodySmSemiBold">
                                      {channel.title}
                                    </ZUIText>
                                  }
                                />
                              </Box>
                              {
                                <ZUIText>
                                  This is the channel description, it is there
                                  sometimes and sometimes its not
                                </ZUIText>
                              }
                              <Box
                                sx={{
                                  display: 'flex',
                                  justifyContent: 'flex-end',
                                  width: '100%',
                                }}
                              >
                                <ZUIButton
                                  label={messages.subscriptionManagement.addSubscription.listItem.subscribeButton()}
                                  onClick={() => {
                                    //something
                                    /*  onSubscribeToChannel(channel.id);
                                setSubscriptionsMenuAnchorEl(null); */
                                  }}
                                  startIcon={Notifications}
                                  variant="secondary"
                                />
                              </Box>
                            </ListItem>
                          ))}
                        </List>
                      </Box>
                    </Box>
                  </Box>
                )}
                subtitle={person.email || ''}
                title={messages.subscriptionManagement.title()}
              />
            );
          }}
        </ZUIFutures>
      </Box>
    </Box>
  );
};

export default SubscriptionsManagementPage;

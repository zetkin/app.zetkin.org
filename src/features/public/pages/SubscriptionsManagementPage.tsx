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
import EmailChannelList from 'features/profile/components/EmailChannelList';
import ZUIFutures from 'zui/ZUIFutures';
import messageIds from '../l10n/messageIds';
import mockPerson from 'utils/testing/mocks/mockPerson';
import ZUIIcon from 'zui/components/ZUIIcon';
import ZUIDivider from 'zui/components/ZUIDivider';
import useMyEmailChannelPreferences from 'features/emails/hooks/useMyEmailChannelPreferences';
import useMyEmailOrgPreferences from 'features/emails/hooks/useMyEmailOrgPreferences';
import ZUILink from 'zui/components/ZUILink';
import useMyEmailOrgPreferencesMutations from 'features/emails/hooks/useMyEmailOrgPreferencesMutations';
import useMyEmailChannelPreferencesMutations from 'features/emails/hooks/useMyEmailChannelPreferencesMutations';
import useChannels from 'features/emails/hooks/useChannels';

type Props = {
  organization: ZetkinOrganization;
};

const SubscriptionsManagementPage: FC<Props> = ({ organization }) => {
  const messages = useMessages(messageIds);
  const allOrgChannelsFuture = useChannels(organization.id);
  const toggleOrgMuted = useMyEmailOrgPreferencesMutations(organization.id);
  const updatePreferenceStatus = useMyEmailChannelPreferencesMutations(
    organization.id
  );

  const person = mockPerson();

  const [isLoadingOrgMuteStatus, setIsLoadingOrgMuteStatus] = useState(false);

  const orgPreferencesFuture = useMyEmailOrgPreferences();
  const channelPreferencesFuture = useMyEmailChannelPreferences(
    organization.id
  );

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
            channelPreferences: channelPreferencesFuture,
            orgPreferences: orgPreferencesFuture,
          }}
        >
          {({
            data: { allOrgChannels, channelPreferences, orgPreferences },
          }) => {
            const currentOrgPreference = orgPreferences.find(
              (preference) => preference.org_id === organization.id
            );
            const orgMuted = currentOrgPreference?.org_status === 'muted';
            const hasChannels = channelPreferences.length > 0;

            const orgChannelsWithoutRelationship = allOrgChannels.filter(
              (channel) =>
                channelPreferences.every(
                  (pref) => pref.channel_id != channel.id
                )
            );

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
                            await toggleOrgMuted('unmuted');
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
                                await toggleOrgMuted('muted');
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
                          {orgChannelsWithoutRelationship.map((channel) => (
                            <ListItem
                              key={channel.id}
                              divider
                              sx={{
                                alignItems: 'flex-start',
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
                              <ZUIText>{channel.description}</ZUIText>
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
                                    updatePreferenceStatus(
                                      channel.id,
                                      'subscribed'
                                    );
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
                renderRightHeaderContent={() => (
                  <ZUIText variant="bodySmRegular">
                    Go
                    <ZUILink href="/my/orgs" text="here" /> to find all orgs
                  </ZUIText>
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

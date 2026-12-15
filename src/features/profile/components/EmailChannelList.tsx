import { List, ListItem } from '@mui/material';
import { FC } from 'react';
import { MailOutline, Notifications, VolumeOff } from '@mui/icons-material';

import ZUIIcon from '../../../zui/components/ZUIIcon';
import ZUISwitch from '../../../zui/components/ZUISwitch';
import { ZetkinChannelPreference } from 'features/emails/types';
import useEmailChannel from 'features/emails/hooks/useEmailChannel';
import ZUIFuture from 'zui/ZUIFuture';
import { useMessages } from 'core/i18n';
import messageIds from '../l10n/messageIds';

type Props = {
  onToggleChannelMuted: (
    channelId: number,
    status: ZetkinChannelPreference['status']
  ) => void;
  orgId: number;
  preferences: ZetkinChannelPreference[];
};

type EmailChannelListItemProps = {
  isFirst: boolean;
  isLast: boolean;
  onToggleMuted: (
    id: number,
    status: ZetkinChannelPreference['status']
  ) => void;
  orgId: number;
  preference: ZetkinChannelPreference;
};

const getStatusIcon = (status: ZetkinChannelPreference['status']) => {
  if (status === 'channel_muted') {
    return VolumeOff;
  } else if (status === 'subscribed') {
    return Notifications;
  } else {
    return MailOutline;
  }
};

const EmailChannelListItem: FC<EmailChannelListItemProps> = ({
  isFirst,
  isLast,
  onToggleMuted,
  orgId,
  preference,
}) => {
  const messages = useMessages(messageIds);
  //TODO: get this from the "related" from preferences,
  // not from individually fetching the channels one by one here
  const channelFuture = useEmailChannel(orgId, preference.channel_id);

  return (
    <ZUIFuture future={channelFuture}>
      {(channel) => (
        <ListItem
          key={channel.id}
          divider={!isLast}
          sx={{
            alignItems: 'center',
            display: 'flex',
            gap: 1,
            paddingBottom: 1,
            paddingTop: !isFirst ? 1 : 0,
            paddingX: 0,
          }}
        >
          <ZUIIcon color="primary" icon={getStatusIcon(preference.status)} />
          <ZUISwitch
            checked={preference.status !== 'channel_muted'}
            fullWidth
            label={
              channel.title ||
              messages.emailPreferences.channels.untitledChannel()
            }
            labelPlacement="start"
            onChange={(checked) => {
              let status: ZetkinChannelPreference['status'];
              if (checked) {
                status = preference.subscribed ? 'subscribed' : null;
              } else {
                status = 'channel_muted';
              }
              onToggleMuted(channel.id, status);
            }}
          />
        </ListItem>
      )}
    </ZUIFuture>
  );
};

const EmailChannelList: FC<Props> = ({
  preferences,
  onToggleChannelMuted,
  orgId,
}) => {
  return (
    <List sx={{ padding: 0 }}>
      {preferences.map((preference, index) => (
        <EmailChannelListItem
          key={preference.channel_id}
          isFirst={index === 0}
          isLast={index === preferences.length - 1}
          onToggleMuted={onToggleChannelMuted}
          orgId={orgId}
          preference={preference}
        />
      ))}
    </List>
  );
};

export default EmailChannelList;

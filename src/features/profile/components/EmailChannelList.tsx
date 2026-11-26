import { List, ListItem } from '@mui/material';
import { FC } from 'react';
import { MailOutline, Notifications, VolumeOff } from '@mui/icons-material';

import ZUIIcon from '../../../zui/components/ZUIIcon';
import ZUISwitch from '../../../zui/components/ZUISwitch';
import { ZetkinPersonEmailChannelPreference } from 'features/emails/types';
import useEmailChannel from 'features/emails/hooks/useEmailChannel';
import ZUIFuture from 'zui/ZUIFuture';

type Props = {
  onToggleChannelMuted: (checked: boolean, channelId: number) => void;
  orgId: number;
  preferences: ZetkinPersonEmailChannelPreference[];
};

type EmailChannelListItemProps = {
  isFirst: boolean;
  isLast: boolean;
  onToggleMuted: (checked: boolean, id: number) => void;
  orgId: number;
  preference: ZetkinPersonEmailChannelPreference;
};

const getStatusIcon = (
  status: ZetkinPersonEmailChannelPreference['status']
) => {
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
            label={channel.title}
            labelPlacement="start"
            onChange={(checked) => onToggleMuted(checked, channel.id)}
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

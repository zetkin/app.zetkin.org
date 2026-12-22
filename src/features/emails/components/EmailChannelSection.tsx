import { ExpandMore } from '@mui/icons-material';
import { FC, useState } from 'react';

import ZUIButton from 'zui/components/ZUIButton';
import ZUIMenu from 'zui/components/ZUIMenu';
import ZUISection from 'zui/components/ZUISection';
import ZUIText from 'zui/components/ZUIText';
import useChannels from '../hooks/useChannels';
import { ZetkinEmail } from 'utils/types/zetkin';
import { useMessages } from 'core/i18n';
import messageIds from '../l10n/messageIds';
import { EmailState } from '../hooks/useEmailState';

type Props = {
  email: ZetkinEmail;
  onChangeChannel: (channelId: number) => void;
  state: EmailState;
};

const EmailChannelSection: FC<Props> = ({ email, onChangeChannel, state }) => {
  const messages = useMessages(messageIds);
  const [channelMenuAnchorEl, setChannelMenuAnchorEl] =
    useState<HTMLButtonElement | null>(null);

  const channels = useChannels(email.organization.id).data || [];
  const currentChannel = channels.find(
    (channel) => channel.id === email?.config.id
  );

  return (
    <>
      <ZUISection
        fullHeight
        renderContent={() => (
          <ZUIText>{currentChannel?.description || 'No description'}</ZUIText>
        )}
        renderRightHeaderContent={() => (
          <ZUIButton
            disabled={
              state === EmailState.SCHEDULED ||
              state === EmailState.SENT ||
              !!email.locked
            }
            endIcon={ExpandMore}
            label={messages.channels.changeButton()}
            onClick={(ev) => setChannelMenuAnchorEl(ev.currentTarget)}
            variant="secondary"
          />
        )}
        title={currentChannel?.title || 'no channel'}
      />
      <ZUIMenu
        anchorEl={channelMenuAnchorEl}
        menuItems={channels.map((channel) => ({
          label: channel.title || 'notitle',
          onClick: () => onChangeChannel(channel.id),
        }))}
        onClose={() => setChannelMenuAnchorEl(null)}
      />
    </>
  );
};

export default EmailChannelSection;

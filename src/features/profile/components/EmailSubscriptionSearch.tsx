import {
  Close,
  EmailOutlined,
  ExpandMore,
  Notifications,
} from '@mui/icons-material';
import Fuse from 'fuse.js';
import {
  Box,
  List,
  ListItem,
  ListItemText,
  Popover,
  Typography,
} from '@mui/material';
import { FC, useMemo, useState } from 'react';

import ZUIButton from 'zui/components/ZUIButton';
import ZUITextField from 'zui/components/ZUITextField';
import {
  ZetkinEmailChannel,
  ZetkinPersonEmailChannelPreference,
} from 'features/emails/types';
import ZUIIcon from 'zui/components/ZUIIcon';
import ZUIText from 'zui/components/ZUIText';
import messageIds from '../l10n/messageIds';
import { Msg, useMessages } from 'core/i18n';

type Props = {
  allChannels: ZetkinEmailChannel[];
  onSubscribeToChannel: (id: number) => void;
  preferences: ZetkinPersonEmailChannelPreference[];
};

const EmailSubscriptionSearch: FC<Props> = ({
  allChannels,
  onSubscribeToChannel,
  preferences,
}) => {
  const messages = useMessages(messageIds);
  const [subscriptionsMenuAnchorEl, setSubscriptionsMenuAnchorEl] =
    useState<HTMLButtonElement | null>(null);
  const [searchString, setSearchString] = useState('');

  const fuse = useMemo(() => {
    return new Fuse(allChannels, {
      keys: ['title'],
      threshold: 0.3,
    });
  }, [allChannels]);

  const filteredChannels = useMemo(
    () =>
      searchString
        ? fuse.search(searchString).map((fuseResult) => fuseResult.item)
        : allChannels,
    [allChannels, fuse, searchString]
  );
  return (
    <>
      <ZUIButton
        endIcon={ExpandMore}
        label={messages.emailPreferences.addSubscription.button()}
        onClick={(ev) => setSubscriptionsMenuAnchorEl(ev.currentTarget)}
        startIcon={Notifications}
        variant="secondary"
      />
      <Popover
        anchorEl={subscriptionsMenuAnchorEl}
        anchorOrigin={{
          horizontal: 'right',
          vertical: 'bottom',
        }}
        onClose={() => setSubscriptionsMenuAnchorEl(null)}
        open={!!subscriptionsMenuAnchorEl}
        transformOrigin={{
          horizontal: 'right',
          vertical: 'top',
        }}
      >
        <Box sx={{ minWidth: 400 }}>
          <Box sx={{ paddingTop: 2, paddingX: 2 }}>
            <ZUITextField
              endIcon={searchString ? Close : undefined}
              fullWidth
              label={messages.emailPreferences.addSubscription.searchInputLabel()}
              onChange={(newValue) => setSearchString(newValue)}
              onEndIconClick={() => setSearchString('')}
              value={searchString}
            />
            {filteredChannels.length === 0 && (
              <Box sx={{ padding: 2 }}>
                <ZUIText>
                  <Msg
                    id={
                      messageIds.emailPreferences.addSubscription
                        .noMatchesMessage
                    }
                    values={{ search: searchString }}
                  />
                </ZUIText>
              </Box>
            )}
          </Box>
          {filteredChannels.length > 0 && (
            <List>
              {filteredChannels.map((channel, index) => {
                const preference = Object.values(preferences).find(
                  (preference) => preference.channel_id === channel.id
                );
                const alreadySubscribed =
                  preference && preference.status === 'subscribed';
                return (
                  <ListItem key={index} sx={{ paddingX: 2, paddingY: 0.5 }}>
                    <Box
                      sx={{
                        alignItems: 'center',
                        display: 'flex',
                        flex: 1,
                        gap: 1,
                      }}
                    >
                      {alreadySubscribed && (
                        <ZUIIcon color="secondary" icon={Notifications} />
                      )}
                      {!alreadySubscribed && (
                        <ZUIIcon color="primary" icon={EmailOutlined} />
                      )}
                      <ListItemText
                        primary={
                          <Typography
                            color={alreadySubscribed ? 'secondary' : 'primary'}
                            variant="labelXlMedium"
                          >
                            {channel.title}
                          </Typography>
                        }
                      />
                    </Box>
                    <ZUIButton
                      disabled={alreadySubscribed}
                      label={
                        alreadySubscribed
                          ? messages.emailPreferences.addSubscription.listItem.alreadySubscribed()
                          : messages.emailPreferences.addSubscription.listItem.subscribeButton()
                      }
                      onClick={() => {
                        onSubscribeToChannel(channel.id);
                        setSubscriptionsMenuAnchorEl(null);
                      }}
                      startIcon={!alreadySubscribed ? Notifications : undefined}
                    />
                  </ListItem>
                );
              })}
            </List>
          )}
        </Box>
      </Popover>
    </>
  );
};

export default EmailSubscriptionSearch;

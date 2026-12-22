import { FC } from 'react';
import { Box } from '@mui/material';

import messageIds from '../l10n/messageIds';
import { Msg, useMessages } from 'core/i18n';
import ZUISection from 'zui/components/ZUISection';
import ZUIText from 'zui/components/ZUIText';
import ZUIAnimatedNumber from 'zui/ZUIAnimatedNumber';
import ZUIDataChip from 'zui/components/ZUIDataChip';

interface EmailTargetsBlockedProps {
  blacklisted: number;
  missingEmail: number;
  total: number;
  unsubscribed: number;
}

const EmailTargetsBlocked: FC<EmailTargetsBlockedProps> = ({
  blacklisted,
  missingEmail,
  total,
  unsubscribed,
}) => {
  const messages = useMessages(messageIds);
  return (
    <ZUISection
      renderContent={() => (
        <>
          <Box
            alignItems="flex-start"
            display="flex"
            justifyContent="space-between"
            width="100%"
          >
            <Box display="flex" flexDirection="column">
              <ZUIText color="secondary">
                <Msg id={messageIds.blocked.missingEmail} />
              </ZUIText>
              <ZUIAnimatedNumber value={missingEmail || 0}>
                {(animatedValue) => {
                  return (
                    <ZUIText>{missingEmail > 0 ? animatedValue : '-'}</ZUIText>
                  );
                }}
              </ZUIAnimatedNumber>
            </Box>
          </Box>
          <Box
            alignItems="flex-start"
            display="flex"
            justifyContent="space-between"
            width="100%"
          >
            <Box display="flex" flexDirection="column">
              <ZUIText color="secondary">
                <Msg id={messageIds.blocked.unsubscribed} />
              </ZUIText>
              <ZUIAnimatedNumber value={unsubscribed || 0}>
                {(animatedValue) => (
                  <ZUIText>{unsubscribed > 0 ? animatedValue : '-'}</ZUIText>
                )}
              </ZUIAnimatedNumber>
            </Box>
          </Box>
          <Box
            alignItems="flex-start"
            display="flex"
            justifyContent="space-between"
            width="100%"
          >
            <Box display="flex" flexDirection="column">
              <ZUIText color="secondary">
                <Msg id={messageIds.blocked.blacklisted} />
              </ZUIText>
              <ZUIAnimatedNumber value={blacklisted || 0}>
                {(animatedValue) => (
                  <ZUIText>{blacklisted > 0 ? animatedValue : '-'}</ZUIText>
                )}
              </ZUIAnimatedNumber>
            </Box>
          </Box>
        </>
      )}
      renderRightHeaderContent={() => (
        <ZUIAnimatedNumber value={total}>
          {(animatedValue) => (
            <ZUIDataChip
              color="main"
              value={parseInt(animatedValue) > 0 ? parseInt(animatedValue) : 0}
            />
          )}
        </ZUIAnimatedNumber>
      )}
      subtitle={messages.blocked.subtitle()}
      title={messages.blocked.title()}
    />
  );
};

export default EmailTargetsBlocked;

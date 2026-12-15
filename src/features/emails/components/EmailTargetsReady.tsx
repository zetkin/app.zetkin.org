import { FC } from 'react';
import { Box } from '@mui/material';

import { EmailState } from '../hooks/useEmailState';
import messageIds from '../l10n/messageIds';
import { Msg, useMessages } from 'core/i18n';
import ZUISection from 'zui/components/ZUISection';
import ZUIText from 'zui/components/ZUIText';
import ZUIDataChip from 'zui/components/ZUIDataChip';
import ZUIAnimatedNumber from 'zui/ZUIAnimatedNumber';

interface EmailTargetsReadyProps {
  lockedReadyTargets: number | null;
  missingEmail: number;
  readyTargets: number;
  numSent: number;
  state: EmailState;
}

const EmailTargetsReady: FC<EmailTargetsReadyProps> = ({
  lockedReadyTargets,
  missingEmail,
  readyTargets,
  numSent,
  state,
}) => {
  const messages = useMessages(messageIds);
  const sent = state === EmailState.SENT;

  let numTargets = 0;
  if (sent) {
    numTargets = numSent;
  } else if (lockedReadyTargets === null) {
    numTargets = readyTargets;
  } else {
    numTargets = lockedReadyTargets;
  }

  return (
    <ZUISection
      fullHeight
      renderContent={() => {
        const hasBeenSent = state === EmailState.SENT;
        const hasMissingEmails = missingEmail > 0;

        if (!hasBeenSent && hasMissingEmails) {
          return (
            <Box padding={2}>
              <ZUIText>
                <Msg
                  id={messageIds.ready.missingEmailsDescription}
                  values={{ numPeople: missingEmail }}
                />
              </ZUIText>
            </Box>
          );
        }
      }}
      renderRightHeaderContent={() => (
        <ZUIAnimatedNumber value={numTargets}>
          {(animatedValue) => (
            <ZUIDataChip
              color="final"
              value={parseInt(animatedValue) > 0 ? parseInt(animatedValue) : 0}
            />
          )}
        </ZUIAnimatedNumber>
      )}
      subtitle={
        sent ? messages.ready.sentSubtitle() : messages.ready.readySubtitle()
      }
      title={messages.ready.title()}
    />
  );
};

export default EmailTargetsReady;

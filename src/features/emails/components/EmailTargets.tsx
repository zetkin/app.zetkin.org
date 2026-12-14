import { Add, Edit, Lock, LockOpen, Visibility } from '@mui/icons-material';
import { Box } from '@mui/material';
import { FC } from 'react';

import { EmailState } from '../hooks/useEmailState';
import messageIds from '../l10n/messageIds';
import { useMessages } from 'core/i18n';
import { ZetkinQuery } from 'utils/types/zetkin';
import ZUISection from 'zui/components/ZUISection';
import ZUIText from 'zui/components/ZUIText';
import ZUIAlert from 'zui/components/ZUIAlert';
import ZUIButton from 'zui/components/ZUIButton';

interface EmailTargetsProps {
  isTargeted: boolean;
  isLoading: boolean;
  isLocked: boolean;
  onOpenQueryDialog: () => void;
  onToggleLocked: () => void;
  readyTargets: number;
  state: EmailState;
  targets: number;
  updateTargets: (filter_spec: Pick<ZetkinQuery, 'filter_spec'>) => void;
}

const EmailTargets: FC<EmailTargetsProps> = ({
  isTargeted,
  isLoading,
  isLocked,
  onToggleLocked,
  onOpenQueryDialog,
  readyTargets,
  state,
  targets,
}) => {
  const messages = useMessages(messageIds);

  //not locked, not targeted
  const notTargeted = !isTargeted && !isLocked;

  //targeted, not locked
  const targetedNotLocked = isTargeted && !isLocked;

  //locked, targeted, with or without publish date
  const targetedAndLocked = isTargeted && isLocked && state !== EmailState.SENT;

  //locked, targeted, published and published is in the past
  const sent = isTargeted && isLocked && state === EmailState.SENT;

  const getSubtitle = () => {
    if (notTargeted) {
      return messages.targets.subtitle.notTargeted();
    } else if (targetedNotLocked) {
      return messages.targets.subtitle.targetedNotLocked();
    } else if (targetedAndLocked) {
      if (state == EmailState.SCHEDULED) {
        return messages.targets.subtitle.scheduled();
      } else {
        return messages.targets.subtitle.targetedAndLocked();
      }
    } else {
      //Must be "sent"
      return messages.targets.subtitle.sent();
    }
  };

  return (
    <ZUISection
      dataPoint={isLocked ? targets : undefined}
      fullHeight
      renderContent={() => (
        <Box
          alignItems="flex-start"
          display="flex"
          flexDirection="column"
          gap={1}
        >
          <ZUIText>{getSubtitle()}</ZUIText>
          {targetedAndLocked && state != EmailState.SCHEDULED && (
            <ZUIAlert
              description={messages.targets.unlockAlert.description()}
              severity="info"
              title={messages.targets.unlockAlert.title()}
            />
          )}
          <Box alignItems="center" display="flex" gap={1} pt={1}>
            {notTargeted && (
              <ZUIButton
                label={messages.targets.defineButton()}
                onClick={() => onOpenQueryDialog()}
                startIcon={Add}
                variant="secondary"
              />
            )}
            {targetedNotLocked && (
              <Box alignItems="center" display="flex">
                <ZUIButton
                  label={messages.targets.editButton()}
                  onClick={() => onOpenQueryDialog()}
                  startIcon={isLocked ? Visibility : Edit}
                  variant="secondary"
                />
              </Box>
            )}
            {targetedAndLocked && (
              <ZUIButton
                label={messages.targets.viewButton()}
                onClick={() => onOpenQueryDialog()}
                startIcon={isLocked ? Visibility : Edit}
                variant="secondary"
              />
            )}
            {sent && (
              <Box alignItems="center" display="flex">
                <ZUIButton
                  label={messages.targets.viewButton()}
                  onClick={() => onOpenQueryDialog()}
                  startIcon={isLocked ? Visibility : Edit}
                  variant="secondary"
                />
              </Box>
            )}
          </Box>
        </Box>
      )}
      renderRightHeaderContent={() => (
        <ZUIButton
          disabled={
            readyTargets === 0 ||
            state === EmailState.SCHEDULED ||
            state === EmailState.SENT
          }
          isLoading={isLoading}
          label={
            isLocked
              ? messages.targets.unlockButton()
              : messages.targets.lockButton()
          }
          onClick={onToggleLocked}
          startIcon={isLocked ? LockOpen : Lock}
          variant={targetedNotLocked ? 'primary' : 'secondary'}
        />
      )}
      title={messages.targets.title()}
    />
  );
};

export default EmailTargets;

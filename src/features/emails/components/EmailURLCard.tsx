import React, { useMemo, useState } from 'react';
import copy from 'copy-to-clipboard';
import { Box } from '@mui/material';
import { OpenInNew } from '@mui/icons-material';

import useMessages from 'core/i18n/useMessages';
import messageIds from '../l10n/messageIds';
import useEmail from '../hooks/useEmail';
import ZUISection from 'zui/components/ZUISection';
import ZUITextField from 'zui/components/ZUITextField';
import ZUIButton from 'zui/components/ZUIButton';
import ZUILink from 'zui/components/ZUILink';

interface EmailURLCardProps {
  isOpen: boolean;
  orgId: number;
  emailId: number;
}

const EmailURLCard = ({ isOpen, orgId, emailId }: EmailURLCardProps) => {
  const email = useEmail(orgId, emailId);
  const messages = useMessages(messageIds);
  const [copied, setCopied] = useState<boolean>(false);
  const timerRef = React.useRef<ReturnType<typeof setTimeout>>();
  const relativeUrl = useMemo(
    () =>
      email.data
        ? `/o/${email.data.organization.id}/viewmail/${email.data.uuid}`
        : '',
    [email.data]
  );
  const absoluteUrl = `${location.protocol}//${location.host}${relativeUrl}`;

  React.useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  const handleClick = () => {
    copy(absoluteUrl);
    setCopied(true);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 2500);
  };

  return (
    <ZUISection
      fullHeight
      renderContent={() => (
        <>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <ZUITextField fullWidth value={absoluteUrl} />
            <ZUIButton
              label={copied ? 'Copied!' : 'Copy'}
              onClick={handleClick}
              variant="secondary"
            />
          </Box>
          <ZUILink
            href={relativeUrl}
            openInNewTab
            text={
              isOpen
                ? messages.urlCard.visitPortal({
                    icon: <OpenInNew fontSize="inherit" />,
                  })
                : messages.urlCard.previewPortal({
                    icon: <OpenInNew fontSize="inherit" />,
                  })
            }
          />
        </>
      )}
      renderRightHeaderContent={() => (
        <Box
          sx={(theme) => ({
            backgroundColor: isOpen
              ? theme.palette.success.main
              : theme.palette.grey[300],
            borderRadius: 5,
            height: 20,
            width: 20,
          })}
        />
      )}
      subtitle={
        isOpen ? messages.urlCard.nowAccepting() : messages.urlCard.willAccept()
      }
      title={isOpen ? messages.urlCard.open() : messages.urlCard.preview()}
    />
  );
};

export default EmailURLCard;

'use client';

import { Box } from '@mui/material';
import { FC, Suspense } from 'react';

import useCurrentUser from 'features/user/hooks/useCurrentUser';
import AppPreferences from 'features/my/components/AppPreferences';
import AccountSettings from 'features/my/components/AccountSettings';
import ZUILogoLoadingIndicator from 'zui/ZUILogoLoadingIndicator';
import ZUISection from 'zui/components/ZUISection';
import ZUIText from 'zui/components/ZUIText';
import { Msg, useMessages } from 'core/i18n';
import messageIds from '../l10n/messageIds';
import ZUILink from 'zui/components/ZUILink';

const SettingsPage: FC = () => {
  const messages = useMessages(messageIds);
  const user = useCurrentUser();

  return (
    <Suspense
      fallback={
        <Box
          alignItems="center"
          display="flex"
          flexDirection="column"
          height="90dvh"
          justifyContent="center"
        >
          <ZUILogoLoadingIndicator />
        </Box>
      }
    >
      {user && (
        <Box display={'flex'} flexDirection="column" gap={2} mt={2}>
          <AppPreferences user={user} />
          <AccountSettings user={user} />
          <ZUISection
            renderContent={() => (
              <ZUIText>
                <Msg
                  id={messageIds.settings.email.description}
                  values={{
                    link: (
                      <ZUILink
                        href="/my/orgs"
                        text={messages.settings.email.link()}
                      />
                    ),
                  }}
                />
              </ZUIText>
            )}
            title={messages.settings.email.title()}
          />
        </Box>
      )}
    </Suspense>
  );
};

export default SettingsPage;

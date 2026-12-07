'use client';

import { Box, Link, List, ListItem } from '@mui/material';
import { FC, Suspense } from 'react';

import useCurrentUser from 'features/user/hooks/useCurrentUser';
import AppPreferences from 'features/my/components/AppPreferences';
import AccountSettings from 'features/my/components/AccountSettings';
import ZUILogoLoadingIndicator from 'zui/ZUILogoLoadingIndicator';
import ZUISection from 'zui/components/ZUISection';
import useUserMemberships from 'features/public/hooks/useUserMemberships';

const SettingsPage: FC = () => {
  const user = useCurrentUser();
  const memberships = useUserMemberships();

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
            renderContent={() => {
              return (
                <List>
                  {memberships.map((membership) => (
                    <ListItem key={membership.organization.id}>
                      <Link
                        href={`/o/${membership.organization.id}/subscriptions`}
                      >
                        {membership.organization.title}
                      </Link>
                    </ListItem>
                  ))}
                </List>
              );
            }}
            subtitle="Manage your email settings for all organisations you are a member of."
            title="Email settings"
          />
        </Box>
      )}
    </Suspense>
  );
};

export default SettingsPage;

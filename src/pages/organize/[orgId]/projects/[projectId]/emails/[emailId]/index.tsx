import { Box, Grid, ThemeProvider } from '@mui/material';
import Head from 'next/head';
import { GetServerSideProps } from 'next';
import { useState } from 'react';

import SmartSearchDialog from 'features/smartSearch/components/SmartSearchDialog';
import EmailLayout from 'features/emails/layout/EmailLayout';
import EmailTargets from 'features/emails/components/EmailTargets';
import EmailTargetsBlocked from 'features/emails/components/EmailTargetsBlocked';
import EmailTargetsReady from 'features/emails/components/EmailTargetsReady';
import { PageWithLayout } from 'utils/types';
import { scaffold } from 'utils/next';
import useEmail from 'features/emails/hooks/useEmail';
import useEmailState, { EmailState } from 'features/emails/hooks/useEmailState';
import useEmailStats from 'features/emails/hooks/useEmailStats';
import { useNumericRouteParams } from 'core/hooks';
import useServerSide from 'core/useServerSide';
import EmailURLCard from 'features/emails/components/EmailURLCard';
import theme from 'zui/theme';
import EmailChannelSection from 'features/emails/components/EmailChannelSection';
import {
  ChannelSubscriptionFilterConfig,
  FILTER_TYPE,
  OPERATION,
} from 'features/smartSearch/components/types';

export const getServerSideProps: GetServerSideProps = scaffold(
  async () => {
    return {
      props: {},
    };
  },
  {
    authLevelRequired: 2,
    localeScope: ['layout.organize.email', 'pages.organizeEmail'],
  }
);

const EmailPage: PageWithLayout = () => {
  const { orgId, emailId } = useNumericRouteParams();
  const {
    data: email,
    isTargeted,
    mutating,
    updateEmail,
    updateTargets,
  } = useEmail(orgId, emailId);
  const {
    numBlocked,
    numTargetMatches,
    readyTargets,
    lockedReadyTargets,
    numSent,
  } = useEmailStats(orgId, emailId);
  const emailState = useEmailState(orgId, emailId);
  const [queryDialogOpen, setQueryDialogOpen] = useState(false);

  const onServer = useServerSide();

  if (onServer || !email) {
    return null;
  }
  const isLocked = !!email.locked;

  return (
    <>
      <Head>
        <title>{email.title}</title>
      </Head>
      <ThemeProvider theme={theme}>
        <Box>
          <Grid columnSpacing={1} container rowSpacing={1}>
            <Grid size={{ md: 4, xs: 12 }}>
              <EmailChannelSection
                email={email}
                onChangeChannel={(channelId) => {
                  updateEmail({ config_id: channelId });
                  const filterConfig: ChannelSubscriptionFilterConfig = {
                    channels: [channelId],
                    condition: 'all',
                    operator: 'subscribed',
                  };
                  updateTargets({
                    filter_spec: [
                      {
                        config: filterConfig,
                        op: OPERATION.ADD,
                        type: FILTER_TYPE.CHANNEL_SUBSCRIPTION,
                      },
                    ],
                  });
                }}
                state={emailState}
              />
            </Grid>
            <Grid size={{ md: 4, xs: 12 }}>
              <EmailTargets
                isLoading={mutating.includes('locked')}
                isLocked={isLocked}
                isTargeted={isTargeted}
                onOpenQueryDialog={() => setQueryDialogOpen(true)}
                onToggleLocked={() => updateEmail({ locked: !email.locked })}
                readyTargets={readyTargets}
                state={emailState}
                targets={numTargetMatches}
              />
            </Grid>
            <Grid size={{ md: 4, xs: 12 }}>
              <EmailURLCard
                emailId={emailId}
                isOpen={emailState == EmailState.SENT}
                orgId={orgId}
              />
            </Grid>
            <Grid size={{ md: 6, xs: 12 }}>
              <EmailTargetsBlocked
                blacklisted={numBlocked.blacklisted}
                missingEmail={numBlocked.noEmail}
                total={numBlocked.any}
                unsubscribed={numBlocked.unsubscribed}
              />
            </Grid>
            <Grid size={{ md: 6, xs: 12 }}>
              <EmailTargetsReady
                lockedReadyTargets={lockedReadyTargets}
                missingEmail={numBlocked.noEmail}
                numSent={numSent}
                readyTargets={readyTargets}
                state={emailState}
              />
            </Grid>
          </Grid>
        </Box>
      </ThemeProvider>
      {queryDialogOpen && (
        <SmartSearchDialog
          onDialogClose={() => setQueryDialogOpen(false)}
          onSave={(query) => {
            updateTargets(query);
            setQueryDialogOpen(false);
          }}
          query={email?.target}
          readOnly={isLocked}
        />
      )}
    </>
  );
};

EmailPage.getLayout = function getLayout(page) {
  return <EmailLayout>{page}</EmailLayout>;
};

export default EmailPage;

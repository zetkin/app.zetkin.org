'use client';

import { FC, useMemo } from 'react';
import { Box, Fade } from '@mui/material';

import MyOrgsListItem from './MyOrgsListItem';
import useUserMemberships from 'features/public/hooks/useUserMemberships';
import useIncrementalDelay from 'features/public/hooks/useIncrementalDelay';
import { ZetkinOrganization } from 'utils/types/zetkin';
import ZUIItemCard from 'zui/components/ZUIItemCard';
import ZUIButton from 'zui/components/ZUIButton';
import mockOrganization from 'utils/testing/mocks/mockOrganization';
import ZUILabel from 'zui/components/ZUILabel';
import { Msg, useMessages } from 'core/i18n';
import messageIds from '../l10n/messageIds';

const MyOrgsList: FC = () => {
  const messages = useMessages(messageIds);
  const memberships = useUserMemberships();
  const nextDelay = useIncrementalDelay();

  //TODO: Update to retreive all the person's channels
  const orgsYouHaveReceivedEmailFrom: ZetkinOrganization[] = [
    mockOrganization(),
  ];

  const sortedMemberships = useMemo(() => {
    return memberships.sort((m0, m1) =>
      m0.organization.title.localeCompare(m1.organization.title)
    );
  }, [memberships]);

  const receivedEmailFromButNotMemberOf = orgsYouHaveReceivedEmailFrom.filter(
    (org) =>
      sortedMemberships.find(
        (membership) => membership.organization.id === org.id
      )
  );

  return (
    <Box display="flex" flexDirection="column" gap={1} m={1}>
      <ZUILabel variant="labelMdMedium">
        <Msg id={messageIds.myOrgs.notYetConnected.label} />
      </ZUILabel>
      {receivedEmailFromButNotMemberOf.map((org) => (
        <Fade
          key={org.id}
          appear
          in
          style={{
            transitionDelay: nextDelay(),
          }}
        >
          <Box>
            <ZUIItemCard
              actions={[
                <ZUIButton key="connect" label="Connect" variant="primary" />,
                <ZUIButton
                  key="organize"
                  href={`/organize/${org.id}`}
                  label={messages.myOrgs.manageEmailSettingsButton()}
                  variant="tertiary"
                />,
              ]}
              avatar={`/api/orgs/${org.id}/avatar`}
              href={`/o/${org.id}`}
              title={org.title}
            />
          </Box>
        </Fade>
      ))}
      <ZUILabel variant="labelMdMedium">
        <Msg id={messageIds.myOrgs.connected.label} />
      </ZUILabel>
      {sortedMemberships.map((membership) => (
        <Fade
          key={membership.organization.id}
          appear
          in
          style={{
            transitionDelay: nextDelay(),
          }}
        >
          <Box>
            <MyOrgsListItem membership={membership} />
          </Box>
        </Fade>
      ))}
    </Box>
  );
};

export default MyOrgsList;

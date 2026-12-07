import KPD from '../../../index';
import { ZetkinChannel } from 'features/emails/types';

const SmokeChannel: ZetkinChannel = {
  archived_status: 'active',
  domain: 'example.com',
  id: 1,
  organization_id: KPD.id,
  published_status: 'recipient_only',
  sender_email: 'info@example.com',
  sender_name: 'KPD',
  title: 'Main channel',
};

export default SmokeChannel;

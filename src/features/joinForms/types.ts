import {
  CUSTOM_FIELD_TYPE,
  EnumChoice,
  ZetkinPerson,
  ZetkinPersonNativeFields,
} from 'utils/types/zetkin';

export type ZetkinJoinFormChannel = {
  channel_id: number;
  description?: string | null;
  title?: string | null;
};

export type ZetkinJoinForm = {
  channels?: ZetkinJoinFormChannel[];
  description: string;
  embeddable: boolean;
  fields: string[];
  id: number;
  org_access: 'sameorg' | 'suborgs';
  organization: {
    id: number;
    title: string;
  };
  renderable: boolean;
  requires_channel_subscription: boolean;
  requires_email_verification: boolean;
  submit_token: string;
  tags: {
    id: number;
    title: string;
  }[];
  title: string;
};

export type ZetkinJoinFormPatchBody = Partial<
  Omit<ZetkinJoinForm, 'id' | 'organization' | 'submit_token'>
>;

export type ZetkinJoinFormPostBody =
  // Most fields are optional
  Partial<Omit<ZetkinJoinForm, 'id' | 'organization' | 'submit_token'>> &
    // Require title and fields
    Pick<ZetkinJoinForm, 'title' | 'fields'>;

export type ZetkinJoinSubmission = {
  accepted: string | null;
  channels: {
    channel_id: number;
    description: string | null;
    subscribed: boolean;
    title: string;
  }[];
  form: {
    fields: string[];
    id: number;
    title: string;
  };
  id: number;
  person_data: ZetkinPerson;
  state: 'pending' | 'accepted';
  submitted: string;
};

export type ZetkinJoinSubmissionPatchBody = Pick<ZetkinJoinSubmission, 'state'>;

type EmbeddedJoinFormDataField =
  | {
      s: keyof ZetkinPersonNativeFields;
    }
  | { l: string; s: string; t: CUSTOM_FIELD_TYPE }
  | { e: EnumChoice[]; l: string; s: string; t: CUSTOM_FIELD_TYPE.ENUM };

export type EmbeddedJoinFormChannel = {
  channel_id: number;
  description: string | null;
  title: string;
};

export type EmbeddedJoinFormData = {
  channels?: EmbeddedJoinFormChannel[];
  fields: EmbeddedJoinFormDataField[];
  formId: number;
  orgId: number;
  requiresChannelSubscription?: boolean;
  token: string;
};

export type EmbeddedJoinFormStatus =
  | 'editing'
  | 'submitted'
  | 'errorSubmitting';

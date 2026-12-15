import { MJMLJsonObject } from 'mjml-core';

export enum BLOCK_TYPES {
  BUTTON = 'button',
  HEADER = 'header',
  LIBRARY_IMAGE = 'libraryImage',
  PARAGRAPH = 'paragraph',
}

export enum InlineNodeKind {
  BOLD = 'bold',
  ITALIC = 'italic',
  LINE_BREAK = 'lineBreak',
  LINK = 'link',
  STRING = 'string',
  VARIABLE = 'variable',
}

export enum BlockKind {
  BUTTON = 'button',
  HEADER = 'header',
  IMAGE = 'image',
  PARAGRAPH = 'paragraph',
}

export type StringNode = {
  kind: InlineNodeKind.STRING;
  value: string;
};

export type VariableNode = {
  kind: InlineNodeKind.VARIABLE;
  name: string;
};

export type LinkNode = {
  content: EmailContentInlineNode[];
  href: string;
  kind: InlineNodeKind.LINK;
  tag: string;
};

export type BoldNode = {
  content: EmailContentInlineNode[];
  kind: InlineNodeKind.BOLD;
};

export type ItalicNode = {
  content: EmailContentInlineNode[];
  kind: InlineNodeKind.ITALIC;
};

export type LineBreakNode = {
  kind: InlineNodeKind.LINE_BREAK;
};

export type EmailContentInlineNode =
  | LineBreakNode
  | ItalicNode
  | BoldNode
  | LinkNode
  | StringNode
  | VariableNode;

export type ButtonBlock = {
  data: {
    href: string;
    tag: string;
    text: string;
  };
  kind: BlockKind.BUTTON;
};

export type HeaderBlock = {
  data: {
    content: EmailContentInlineNode[];
    level: 1 | 2 | 3 | 4;
  };
  kind: BlockKind.HEADER;
};

export type ImageBlock = {
  data: {
    alt: string;
    fileId: number;
    src: string;
  };
  kind: BlockKind.IMAGE;
};

export type ParagraphBlock = {
  data: {
    content: EmailContentInlineNode[];
  };
  kind: BlockKind.PARAGRAPH;
};

export type EmailContentBlock =
  | ButtonBlock
  | HeaderBlock
  | ImageBlock
  | ParagraphBlock;

export type EmailContent = {
  blocks: EmailContentBlock[];
};

export enum BlockProblem {
  INVALID_BUTTON_URL = 'invalidButtonURL',
  DEFAULT_BUTTON_TEXT = 'defaultButtonText',
  BUTTON_TEXT_MISSING = 'buttonTextMissing',
  INVALID_LINK_URL = 'invalidLinkURL',
}

export enum DeliveryProblem {
  EMPTY = 'empty',
  CONTENT_ERROR = 'contentError',
  NO_SUBJECT = 'noSubject',
  NOT_TARGETED = 'notTargeted',
  TARGETS_NOT_LOCKED = 'targetsNotLocked',
}

export type BlockAttributes = {
  button?: Partial<{
    'background-color': string;
    border: string;
    'border-bottom': string;
    'border-left': string;
    'border-radius': string;
    'border-right': string;
    'border-top': string;
    color: string;
    'container-background-color': string;
    'font-family': string;
    'font-size': string;
    'font-style': string;
    'font-weight': string;
    height: string;
    'inner-padding': string;
    'letter-spacing': string;
    'line-height': string;
    padding: string;
    'padding-bottom': string;
    'padding-left': string;
    'padding-right': string;
    'padding-top': string;
    'text-align': string;
    'text-decoration': string;
    'text-transform': string;
    'vertical-align': string;
    width: string | null;
  }>;
  image?: Partial<{
    border: string;
    'border-bottom': string;
    'border-left': string;
    'border-radius': string;
    'border-right': string;
    'border-top': string;
    'container-background-color': string;
    padding: string;
    'padding-bottom': string;
    'padding-left': string;
    'padding-right': string;
    'padding-top': string;
  }>;
};

export type EmailTheme = {
  block_attributes?: BlockAttributes;
  css?: string;
  frame_mjml: MJMLJsonObject | null;
  id: number;
};

export type EmailThemePatchBody = Partial<
  Pick<EmailTheme, 'block_attributes' | 'css' | 'frame_mjml'>
>;

export type ThemeSection = keyof EmailThemePatchBody;

export type ZetkinEmailRecipient = {
  delivered: string | null;
  email: {
    id: number;
    title: string;
  };
  email_address: string | null;
  error: string | null;
  id: number;
  opened: string | null;
  person: {
    first_name: string;
    id: number;
    last_name: string;
  };
  sent: string | null;
  status: 'pending' | 'sent' | 'delivered' | 'opened' | 'failed' | 'bounced';
};

export type DeliveryLogRecipient = Pick<
  ZetkinEmailRecipient,
  | 'delivered'
  | 'email_address'
  | 'error'
  | 'id'
  | 'opened'
  | 'person'
  | 'sent'
  | 'status'
>;

export type ZetkinEmailLink = {
  email: {
    id: number;
    title: string;
  };
  id: number;
  tag: string;
  url: string;
};

export type EmailLinkWithMeta = ZetkinEmailLink & {
  clicks: number;
  text: string;
};

export type EmailInsights = {
  id: number;
  links: EmailLinkWithMeta[];
  opensByDate: {
    accumulatedOpens: number;
    date: string;
  }[];
};

export type ZetkinEmailStats = {
  id: number;
  num_blocked: {
    any: number;
    blacklisted: number;
    no_email: number;
    unsubscribed: number;
  };
  num_clicks: number;
  num_clicks_by_link: Record<number, number | undefined>;
  num_locked_targets: number | null;
  num_opened: number;
  num_sent: number;
  num_target_matches: number;
};

export type ZetkinChannelPreference = {
  channel_id: number;
  last_received: string | null;
  muted: string | null; //Time muted, in ISO
  muted_by_user_id: number | null;
  status: 'channel_muted' | 'subscribed' | null;
  subscribed: string | null;
  subscribed_by_user_id: number | null;
};

export type ZetkinEmailOrgPreference = {
  org_id: number;
  org_muted: string;
  org_muted_by_user_id: number;
  org_status: 'muted' | 'unmuted';
};

export type ZetkinEmailOrgPreferencePatchBody = Pick<
  ZetkinEmailOrgPreference,
  'org_status'
>;

export type EmailOrgPreferenceWithId = ZetkinEmailOrgPreference & {
  id: number;
};

export type EmailChannelPreferenceWithId = ZetkinChannelPreference & {
  id: number;
};

export const zetkinChannelPublishedStatuses = [
  'public',
  'recipient_only',
] as const;

export type ZetkinChannelPublishedStatus =
  (typeof zetkinChannelPublishedStatuses)[number];

export const zetkinChannelArchivedStatuses = ['active', 'archived'];

export type ZetkinChannelArchivedStatus =
  (typeof zetkinChannelArchivedStatuses)[number];

export type ZetkinChannel = {
  archived?: string;
  archived_by_user_id?: number;
  archived_status: ZetkinChannelArchivedStatus;
  description?: string;
  domain: string;
  id: number;
  organization_id: number;
  published?: string;
  published_status: ZetkinChannelPublishedStatus;
  sender_email: string;
  sender_name: string;
  title?: string;
};

export type ZetkinChannelPatchBody = Partial<
  Pick<
    ZetkinChannel,
    | 'title'
    | 'description'
    | 'sender_name'
    | 'published_status'
    | 'archived_status'
  >
>;

export type ZetkinChannelPostBody = Pick<
  ZetkinChannel,
  'domain' | 'title' | 'description' | 'sender_name' | 'sender_email'
> & {
  published_status?: ZetkinChannelPublishedStatus;
};

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import {
  EmailInsights,
  EmailTheme,
  ZetkinChannel,
  ZetkinEmailStats,
  ZetkinChannelPreference,
  DeliveryLogRecipient,
  ZetkinEmailOrgPreference,
  EmailOrgPreferenceWithId,
  EmailChannelPreferenceWithId,
} from './types';
import {
  RemoteItem,
  remoteItem,
  remoteItemDeleted,
  remoteItemUpdated,
  RemoteList,
  remoteList,
  remoteListLoad,
  remoteListLoaded,
} from 'utils/storeUtils';
import { ZetkinEmail, ZetkinLink } from 'utils/types/zetkin';

type SerializedError = {
  message: string;
  name: string;
};

export interface EmailStoreSlice {
  channelPreferencesByPersonId: Record<
    number,
    RemoteList<EmailChannelPreferenceWithId>
  >;
  channelsById: Record<number, RemoteItem<ZetkinChannel>>;
  activeChannelsList: RemoteList<ZetkinChannel>;
  emailList: RemoteList<ZetkinEmail>;
  themeList: RemoteList<EmailTheme>;
  linksByEmailId: Record<number, RemoteList<ZetkinLink>>;
  myOrgPreferenceList: RemoteList<EmailOrgPreferenceWithId>;
  myChannelPreferencesByOrgId: Record<
    number,
    RemoteList<EmailChannelPreferenceWithId>
  >;
  orgEmailPreferencesByPersonId: Record<
    number,
    RemoteItem<EmailOrgPreferenceWithId>
  >;
  recipientsByEmailId: Record<number, RemoteList<DeliveryLogRecipient>>;
  statsById: Record<number, RemoteItem<ZetkinEmailStats>>;
  insightsByEmailId: Record<number, RemoteItem<EmailInsights>>;
  themeUpdateError: SerializedError | null;
  themeJsonError: Record<'block_attributes' | 'css' | 'frame_mjml', boolean>;
  themeEditorValue: Record<'block_attributes' | 'css' | 'frame_mjml', string>;
}

const initialState: EmailStoreSlice = {
  activeChannelsList: remoteList(),
  channelPreferencesByPersonId: {},
  channelsById: {},
  emailList: remoteList(),
  insightsByEmailId: {},
  linksByEmailId: {},
  myChannelPreferencesByOrgId: {},
  myOrgPreferenceList: remoteList(),
  orgEmailPreferencesByPersonId: {},
  recipientsByEmailId: {},
  statsById: {},
  themeEditorValue: { block_attributes: '', css: '', frame_mjml: '' },
  themeJsonError: { block_attributes: false, css: false, frame_mjml: false },
  themeList: remoteList(),
  themeUpdateError: null,
};

const emailsSlice = createSlice({
  initialState,
  name: 'emails',
  reducers: {
    activeChannelsError: (state, action: PayloadAction<string>) => {
      state.activeChannelsList.error = action.payload;
      state.activeChannelsList.isLoading = false;
      state.activeChannelsList.loaded = new Date().toISOString();
    },
    activeChannelsLoad: (state) => {
      state.activeChannelsList.isLoading = true;
    },
    activeChannelsLoaded: (state, action: PayloadAction<ZetkinChannel[]>) => {
      state.activeChannelsList = remoteList(action.payload);
      state.activeChannelsList.loaded = new Date().toISOString();
    },
    channelCreate: (state) => {
      state.activeChannelsList.isLoading = true;
    },
    channelCreateError: (state) => {
      state.activeChannelsList.isLoading = false;
    },
    channelCreated: (state, action: PayloadAction<ZetkinChannel>) => {
      const channel = action.payload;
      state.activeChannelsList.isLoading = false;
      state.activeChannelsList.items.push(
        remoteItem(channel.id, { data: channel })
      );
    },
    channelLoad: (state, action: PayloadAction<number>) => {
      const channelId = action.payload;
      state.channelsById[channelId] ||= remoteItem(channelId);
      state.channelsById[channelId].isLoading = true;
    },
    channelLoaded: (state, action: PayloadAction<ZetkinChannel>) => {
      const channel = action.payload;

      state.channelsById[channel.id] ||= remoteItem(channel.id);
      state.channelsById[channel.id].data = channel;
      state.channelsById[channel.id].loaded = new Date().toISOString();
    },
    channelUpdate: (state) => {
      state.activeChannelsList.isLoading = true;
    },
    channelUpdateError: (state) => {
      state.activeChannelsList.isLoading = false;
    },
    channelUpdated: (state, action: PayloadAction<ZetkinChannel>) => {
      const channel = action.payload;
      if (channel.archived_status === 'archived') {
        remoteItemDeleted(state.activeChannelsList, channel.id);
        return;
      }

      remoteItemUpdated(state.activeChannelsList, channel);
    },
    emailCreate: (state) => {
      state.emailList.isLoading = true;
    },
    emailCreated: (state, action: PayloadAction<ZetkinEmail>) => {
      const email = action.payload;
      state.emailList.isLoading = false;
      state.emailList.items.push(remoteItem(email.id, { data: email }));
    },
    emailCreatedNoRedirect: (state, action: PayloadAction<ZetkinEmail>) => {
      const email = action.payload;
      state.emailList.isLoading = false;
      state.emailList.items.push(remoteItem(email.id, { data: email }));
    },
    emailDeleted: (state, action: PayloadAction<number>) => {
      const emailId = action.payload;
      const item = state.emailList.items.find((item) => item.id === emailId);
      if (item) {
        item.deleted = true;
        state.emailList.isStale = true;
      }
    },
    emailLinksLoad: (state, action: PayloadAction<number>) => {
      const id = action.payload;
      state.linksByEmailId[id] = remoteList<ZetkinLink>();
      state.linksByEmailId[id].isLoading = true;
    },
    emailLinksLoaded: (
      state,
      action: PayloadAction<[number, ZetkinLink[]]>
    ) => {
      const [id, links] = action.payload;
      const timestamp = new Date().toISOString();

      state.linksByEmailId[id] = remoteList<ZetkinLink>(links);
      state.linksByEmailId[id].loaded = timestamp;
    },
    emailLoad: (state, action: PayloadAction<number>) => {
      const id = action.payload;
      const item = state.emailList.items.find((item) => item.id == id);
      state.emailList.items = state.emailList.items
        .filter((item) => item.id != id)
        .concat([remoteItem(id, { data: item?.data, isLoading: true })]);
    },
    emailLoaded: (state, action: PayloadAction<ZetkinEmail>) => {
      const id = action.payload.id;
      const item = state.emailList.items.find((item) => item.id == id);
      if (item) {
        item.data = action.payload;
        item.loaded = new Date().toISOString();
        item.isLoading = false;
        item.isStale = false;
      }
    },
    emailUpdate: (state, action: PayloadAction<[number, string[]]>) => {
      const [id, mutating] = action.payload;
      const item = state.emailList.items.find((item) => item.id == id);
      if (item) {
        item.mutating = mutating;
      }
    },
    emailUpdated: (state, action: PayloadAction<[ZetkinEmail, string[]]>) => {
      const [email, mutating] = action.payload;
      const item = state.emailList.items.find((item) => item.id == email.id);
      const statsItem = state.statsById[email.id];

      const lockedStateChanged = email.locked != item?.data?.locked;
      const targetFilterChanged =
        !!email.target?.filter_spec &&
        JSON.stringify(email.target.filter_spec) !==
          JSON.stringify(item?.data?.target?.filter_spec);

      if (statsItem && (lockedStateChanged || targetFilterChanged)) {
        statsItem.isStale = true;
      }

      if (item) {
        item.mutating = item.mutating.filter(
          (attr) => !mutating.includes(attr)
        );
        if (item.data) {
          item.data = email;
        }
      }

      state.emailList.items = state.emailList.items
        .filter((mail) => mail.id != email.id)
        .concat([remoteItem(email.id, { data: email })]);
    },
    emailsLoad: (state) => {
      state.emailList.isLoading = true;
    },
    emailsLoaded: (state, action: PayloadAction<ZetkinEmail[]>) => {
      const emails = action.payload;
      const timestamp = new Date().toISOString();
      state.emailList = remoteList(emails);
      state.emailList.loaded = timestamp;
      state.emailList.items.forEach((item) => (item.loaded = timestamp));
    },
    insightsLoad: (state, action: PayloadAction<number>) => {
      const emailId = action.payload;
      state.insightsByEmailId[emailId] ||= remoteItem<EmailInsights>(emailId);
      state.insightsByEmailId[emailId].isLoading = true;
    },
    insightsLoaded: (state, action: PayloadAction<EmailInsights>) => {
      const insights = action.payload;
      state.insightsByEmailId[insights.id] = remoteItem(insights.id, {
        data: insights,
        loaded: new Date().toISOString(),
      });
    },
    myChannelPreferenceUpdated: (
      state,
      action: PayloadAction<[number, ZetkinChannelPreference]>
    ) => {
      // TODO
      const [orgId, prefs] = action.payload;
      remoteItemUpdated(state.myChannelPreferencesByOrgId[orgId], {
        id: prefs.channel_id,
        ...prefs,
      });
    },
    myChannelPreferencesError: (
      state,
      action: PayloadAction<[number, string]>
    ) => {
      const [orgId, error] = action.payload;
      state.myChannelPreferencesByOrgId[orgId].isLoading = false;
      state.myChannelPreferencesByOrgId[orgId].loaded =
        new Date().toISOString();
      state.myChannelPreferencesByOrgId[orgId].error = error;
    },
    myChannelPreferencesLoad: (state, action: PayloadAction<number>) => {
      const orgId = action.payload;
      state.myChannelPreferencesByOrgId[orgId] = remoteListLoad(
        state.myChannelPreferencesByOrgId[orgId]
      );
    },
    myChannelPreferencesLoaded: (
      state,
      action: PayloadAction<[number, ZetkinChannelPreference[]]>
    ) => {
      const [orgId, channelPreferences] = action.payload;
      state.myChannelPreferencesByOrgId[orgId] = remoteListLoaded(
        channelPreferences.map((preference) => ({
          id: preference.channel_id,
          ...preference,
        }))
      );
    },
    myOrgPreferenceUpdated: (
      state,
      action: PayloadAction<ZetkinEmailOrgPreference>
    ) => {
      const orgPref = action.payload;
      remoteItemUpdated(state.myOrgPreferenceList, {
        id: orgPref.org_id,
        ...orgPref,
      });
    },
    myOrgPreferencesError: (state, action: PayloadAction<unknown>) => {
      state.myOrgPreferenceList.isLoading = false;
      state.myOrgPreferenceList.loaded = new Date().toISOString();
      state.myOrgPreferenceList.error = action.payload;
    },
    myOrgPreferencesLoad: (state) => {
      state.myOrgPreferenceList = remoteListLoad(state.myOrgPreferenceList);
    },
    myOrgPreferencesLoaded: (
      state,
      action: PayloadAction<ZetkinEmailOrgPreference[]>
    ) => {
      const orgPrefs = action.payload;
      state.myOrgPreferenceList = remoteListLoaded(
        orgPrefs.map((zetkinPref) => ({ id: zetkinPref.org_id, ...zetkinPref }))
      );
    },
    personChannelPreferenceUpdated: (
      state,
      action: PayloadAction<[number, ZetkinChannelPreference]>
    ) => {
      const [personId, pref] = action.payload;
      remoteItemUpdated(state.channelPreferencesByPersonId[personId], {
        ...pref,
        id: pref.channel_id,
      });
    },
    personChannelPreferencesError: (
      state,
      action: PayloadAction<[number, string]>
    ) => {
      const [personId, error] = action.payload;
      state.channelPreferencesByPersonId[personId] ||= remoteList();
      state.channelPreferencesByPersonId[personId].error = error;
      state.channelPreferencesByPersonId[personId].isLoading = false;
      state.channelPreferencesByPersonId[personId].loaded =
        new Date().toISOString();
    },
    personChannelPreferencesLoad: (state, action: PayloadAction<number>) => {
      const personId = action.payload;
      state.channelPreferencesByPersonId[personId] = remoteListLoad(
        state.channelPreferencesByPersonId[personId] ?? null
      );
    },
    personChannelPreferencesLoaded: (
      state,
      action: PayloadAction<[number, ZetkinChannelPreference[]]>
    ) => {
      const [personId, preferences] = action.payload;
      state.channelPreferencesByPersonId[personId] = remoteListLoaded(
        preferences.map((pref) => ({ ...pref, id: pref.channel_id }))
      );
    },
    personOrgEmailPreferencesError: (
      state,
      action: PayloadAction<[number, unknown]>
    ) => {
      const [personId, error] = action.payload;
      state.orgEmailPreferencesByPersonId[personId] = remoteItem(personId, {
        data: state.orgEmailPreferencesByPersonId[personId]?.data,
        error,
        loaded: new Date().toISOString(),
      });
    },
    personOrgEmailPreferencesLoad: (state, action: PayloadAction<number>) => {
      const personId = action.payload;
      state.orgEmailPreferencesByPersonId[personId] ||= remoteItem(personId);
      state.orgEmailPreferencesByPersonId[personId].isLoading = true;
    },
    personOrgEmailPreferencesLoaded: (
      state,
      action: PayloadAction<[number, ZetkinEmailOrgPreference]>
    ) => {
      const [personId, preferences] = action.payload;
      state.orgEmailPreferencesByPersonId[personId] = remoteItem(personId, {
        data: { ...preferences, id: personId },
        loaded: new Date().toISOString(),
      });
    },
    recipientsError: (state, action: PayloadAction<[number, string]>) => {
      const [emailId, error] = action.payload;
      const recipients = state.recipientsByEmailId[emailId];
      recipients.error = error;
      recipients.isLoading = false;
      recipients.loaded = new Date().toISOString();
    },
    recipientsLoad: (state, action: PayloadAction<number>) => {
      const emailId = action.payload;
      state.recipientsByEmailId[emailId] = remoteList<DeliveryLogRecipient>();
      state.recipientsByEmailId[emailId].isLoading = true;
    },
    recipientsLoaded: (
      state,
      action: PayloadAction<[number, DeliveryLogRecipient[]]>
    ) => {
      const [emailId, recipients] = action.payload;
      state.recipientsByEmailId[emailId] = remoteList(recipients);
      state.recipientsByEmailId[emailId].loaded = new Date().toISOString();
    },
    statsLoad: (state, action: PayloadAction<number>) => {
      const id = action.payload;
      const statsItem = state.statsById[id];
      state.statsById[id] = remoteItem<ZetkinEmailStats>(id, {
        data: statsItem?.data || {
          id,
          num_blocked: {
            any: 0,
            blacklisted: 0,
            no_email: 0,
            unsubscribed: 0,
          },
          num_clicks: 0,
          num_clicks_by_link: {},
          num_locked_targets: 0,
          num_opened: 0,
          num_sent: 0,
          num_target_matches: 0,
        },
        isLoading: true,
      });
    },
    statsLoaded: (
      state,
      action: PayloadAction<ZetkinEmailStats & { id: number }>
    ) => {
      state.statsById[action.payload.id] = remoteItem<ZetkinEmailStats>(
        action.payload.id,
        {
          data: action.payload,
          isLoading: false,
          isStale: false,
          loaded: new Date().toISOString(),
        }
      );
    },
    themeCreate: (state) => {
      state.themeList.isLoading = true;
    },
    themeCreated: (state, action: PayloadAction<[EmailTheme, number]>) => {
      const [theme, orgId] = action.payload;
      const themeWithOrgId = { ...theme, orgId };
      state.themeList.isLoading = false;
      state.themeList.items.push(
        remoteItem(theme.id, { data: themeWithOrgId })
      );
      state.themeEditorValue = {
        block_attributes: JSON.stringify(theme.block_attributes, null, 2),
        css: theme.css || '',
        frame_mjml: JSON.stringify(theme.frame_mjml, null, 2),
      };
    },
    themeDeleted: (state, action: PayloadAction<[number, number]>) => {
      const [, themeId] = action.payload;
      const item = state.themeList.items.find((item) => item.id === themeId);
      if (item) {
        item.deleted = true;
        state.themeList.isStale = true;
      }
    },
    themeEditorValueChanged: (
      state,
      action: PayloadAction<['block_attributes' | 'css' | 'frame_mjml', string]>
    ) => {
      const [section, newValue] = action.payload;
      state.themeEditorValue = {
        ...state.themeEditorValue,
        [section]: newValue,
      };

      if (section !== 'css') {
        try {
          JSON.parse(newValue);
          state.themeJsonError[section] = false;
        } catch {
          state.themeJsonError[section] = true;
        }
      }
    },
    themeLoad: (state, action: PayloadAction<number>) => {
      const id = action.payload;
      const item = state.themeList.items.find((item) => item.id == id);
      state.themeList.items = state.themeList.items
        .filter((item) => item.id != id)
        .concat([remoteItem(id, { data: item?.data, isLoading: true })]);
    },
    themeLoaded: (state, action: PayloadAction<EmailTheme>) => {
      const theme = action.payload;
      const item = state.themeList.items.find((item) => item.id == theme.id);
      if (item) {
        item.data = action.payload;
        item.loaded = new Date().toISOString();
        item.isLoading = false;
        item.isStale = false;
      }
      state.themeEditorValue = {
        block_attributes: JSON.stringify(theme.block_attributes, null, 2),
        css: theme.css || '',
        frame_mjml: JSON.stringify(theme.frame_mjml, null, 2),
      };
    },
    themeUpdate: (state, action: PayloadAction<[number, string[]]>) => {
      const [id, mutating] = action.payload;
      const item = state.themeList.items.find((item) => item.id == id);
      if (item) {
        item.mutating = mutating;
      }
    },
    themeUpdateErrorAdded: (state, action: PayloadAction<SerializedError>) => {
      state.themeUpdateError = action.payload;
    },
    themeUpdateErrorRemoved: (state) => {
      state.themeUpdateError = null;
    },
    themeUpdated: (state, action: PayloadAction<[EmailTheme, string[]]>) => {
      const [theme, mutating] = action.payload;
      const item = state.themeList.items.find((item) => item.id == theme.id);

      if (item) {
        item.mutating = item.mutating.filter(
          (attr) => !mutating.includes(attr)
        );
        if (item.data) {
          item.data = theme;
        }
      }

      state.themeList.items = state.themeList.items.concat([
        remoteItem(theme.id, { data: theme }),
      ]);
    },
    themesLoad: (state) => {
      state.themeList.isLoading = true;
    },
    themesLoaded: (state, action: PayloadAction<EmailTheme[]>) => {
      const themes = action.payload;
      const timestamp = new Date().toISOString();
      state.themeList = remoteList(themes);
      state.themeList.loaded = timestamp;
      state.themeList.items.forEach((item) => (item.loaded = timestamp));
    },
  },
});

export default emailsSlice;
export const {
  channelLoad,
  channelLoaded,
  channelCreate,
  channelCreateError,
  channelCreated,
  activeChannelsLoad,
  activeChannelsError,
  activeChannelsLoaded,
  channelUpdate,
  channelUpdateError,
  channelUpdated,
  emailCreate,
  emailCreated,
  emailCreatedNoRedirect,
  emailDeleted,
  emailLinksLoad,
  emailLinksLoaded,
  emailLoad,
  emailLoaded,
  emailUpdate,
  emailUpdated,
  emailsLoad,
  emailsLoaded,
  insightsLoad,
  insightsLoaded,
  personChannelPreferenceUpdated,
  personChannelPreferencesError,
  personChannelPreferencesLoad,
  personChannelPreferencesLoaded,
  personOrgEmailPreferencesError,
  personOrgEmailPreferencesLoad,
  personOrgEmailPreferencesLoaded,
  myChannelPreferenceUpdated,
  myOrgPreferencesError,
  myOrgPreferencesLoad,
  myOrgPreferencesLoaded,
  myOrgPreferenceUpdated,
  myChannelPreferencesError,
  myChannelPreferencesLoad,
  myChannelPreferencesLoaded,
  recipientsError,
  recipientsLoad,
  recipientsLoaded,
  themeCreate,
  themeCreated,
  themeDeleted,
  themeLoad,
  themeLoaded,
  themeUpdate,
  themeUpdated,
  themesLoad,
  themesLoaded,
  statsLoad,
  statsLoaded,
  themeUpdateErrorAdded,
  themeUpdateErrorRemoved,
  themeEditorValueChanged,
} = emailsSlice.actions;

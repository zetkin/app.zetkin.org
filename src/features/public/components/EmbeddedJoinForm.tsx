'use client';

import { FC, useEffect, useState } from 'react';
// Type definitions for the new experimental stuff like useFormState in
// react-dom are lagging behind the implementation so it's necessary to silence
// the TypeScript error about the lack of type definitions here in order to
// import this.
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import { useFormState } from 'react-dom';

import {
  EmbeddedJoinFormChannel,
  EmbeddedJoinFormData,
  EmbeddedJoinFormStatus,
} from 'features/joinForms/types';
import { Msg, useMessages } from 'core/i18n';
import globalMessageIds from 'core/i18n/messageIds';
import submitJoinForm from 'features/joinForms/actions/submitEmbeddedJoinForm';
import messageIds from 'features/joinForms/l10n/messageIds';
import { CUSTOM_FIELD_TYPE } from 'utils/types/zetkin';

type Props = {
  channels: EmbeddedJoinFormChannel[];
  encrypted: string;
  fields: EmbeddedJoinFormData['fields'];
  requiresChannelSubscription: boolean;
};

const EmbeddedJoinForm: FC<Props> = ({
  channels,
  encrypted,
  fields,
  requiresChannelSubscription,
}) => {
  const globalMessages = useMessages(globalMessageIds);
  const [missingSubscription, setMissingSubscription] = useState(false);
  const [selectedChannelIds, setSelectedChannelIds] = useState<number[]>(
    channels.map((channel) => channel.channel_id)
  );

  const [status, action] = useFormState<EmbeddedJoinFormStatus, FormData>(
    submitJoinForm,
    'editing'
  );

  const actionWhileTrickingTypescript = action;

  useEffect(() => {
    if (status == 'submitted') {
      const url = new URL(location.toString());
      const query = url.searchParams;
      const redirectUrl = query.get('redirect');

      if (redirectUrl) {
        const win = window.parent || window;
        win.location.href = redirectUrl;
      }
    }
  }, [status]);

  const showErrorMessage = status === 'errorSubmitting' || missingSubscription;

  return (
    <div>
      {status !== 'submitted' && (
        <form
          action={actionWhileTrickingTypescript}
          onChange={() => setMissingSubscription(false)}
          onSubmit={(evt) => {
            if (requiresChannelSubscription) {
              const formData = new FormData(evt.currentTarget);
              const selectedChannels = formData.getAll(
                '__channel_subscriptions'
              );

              if (selectedChannels.length === 0) {
                evt.preventDefault();
                setMissingSubscription(true);
              }
            }
          }}
        >
          <input name="__joinFormData" type="hidden" value={encrypted} />
          {fields.map((field) => {
            const isCustom = 'l' in field;
            const isEnum =
              isCustom && field.t == CUSTOM_FIELD_TYPE.ENUM && 'e' in field;
            const label = isCustom
              ? field.l
              : globalMessages.personFields[field.s]();

            if (isEnum) {
              return (
                <div key={field.s} className="zetkin-joinform__field">
                  <label htmlFor={field.s}>{label}</label>
                  <br />
                  <select id={field.s} name={field.s}>
                    {field.e.map((v) => {
                      return (
                        <option key={v.key} value={v.key}>
                          {v.key}
                        </option>
                      );
                    })}
                  </select>
                </div>
              );
            } else {
              return (
                <div key={field.s} className="zetkin-joinform__field">
                  <label>
                    {label}
                    <div>
                      {field.s != 'gender' && (
                        <input
                          name={field.s}
                          required={
                            field.s == 'first_name' ||
                            field.s == 'last_name' ||
                            (field.s == 'email' &&
                              requiresChannelSubscription) ||
                            (field.s === 'email' &&
                              selectedChannelIds.length > 0)
                          }
                          type={field.s === 'email' ? 'email' : 'text'}
                        />
                      )}
                      {field.s == 'gender' && (
                        <select name={field.s}>
                          <option value="unspecified">
                            {globalMessages.genderOptions.unspecified()}
                          </option>
                          <option value="m">
                            {globalMessages.genderOptions.m()}
                          </option>
                          <option value="f">
                            {globalMessages.genderOptions.f()}
                          </option>
                          <option value="o">
                            {globalMessages.genderOptions.o()}
                          </option>
                        </select>
                      )}
                    </div>
                  </label>
                </div>
              );
            }
          })}
          {channels.length > 0 && (
            <div className="zetkin-joinform__field zetkin-joinform__channels">
              <label>
                {requiresChannelSubscription ? (
                  <Msg
                    id={messageIds.embedding.channelSubscriptionRequired}
                    values={{ numChannels: channels.length }}
                  />
                ) : (
                  <Msg
                    id={messageIds.embedding.channelSubscriptionOptional}
                    values={{ numChannels: channels.length }}
                  />
                )}
              </label>
              {channels.map((channel) => (
                <div
                  key={channel.channel_id}
                  className="zetkin-joinform__channel"
                >
                  <label>
                    <input
                      checked={
                        channels.length === 1 && requiresChannelSubscription
                          ? true
                          : undefined
                      }
                      defaultChecked
                      name="__channel_subscriptions"
                      onChange={(ev) => {
                        const checked = ev.target.checked;
                        const channelId = +ev.target.value;
                        if (checked) {
                          setSelectedChannelIds([
                            ...selectedChannelIds,
                            channelId,
                          ]);
                        } else {
                          setSelectedChannelIds(
                            selectedChannelIds.filter((id) => id !== channelId)
                          );
                        }
                      }}
                      type="checkbox"
                      value={channel.channel_id}
                    />{' '}
                    {channel.title}
                  </label>
                  {channel.description && (
                    <div className="zetkin-joinform__channel-description">
                      {channel.description}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
          {showErrorMessage && (
            <p className="zetkin-joinform__error">
              {missingSubscription && (
                <Msg id={messageIds.embedding.missingChannelSubscription} />
              )}
              {status === 'errorSubmitting' && (
                <Msg id={messageIds.embedding.submitError} />
              )}
            </p>
          )}
          <button className="zetkin-joinform__submit-button" type="submit">
            <Msg id={messageIds.embedding.submitButton} />
          </button>
        </form>
      )}
      {status == 'submitted' && (
        <h2>
          <Msg id={messageIds.embedding.formSubmitted} />
        </h2>
      )}
    </div>
  );
};

export default EmbeddedJoinForm;

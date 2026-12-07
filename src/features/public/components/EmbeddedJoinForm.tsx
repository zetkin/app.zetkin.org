'use client';

import { FC, useEffect } from 'react';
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
};

const EmbeddedJoinForm: FC<Props> = ({ channels, encrypted, fields }) => {
  const globalMessages = useMessages(globalMessageIds);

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

  return (
    <div>
      {status == 'editing' && (
        <form action={actionWhileTrickingTypescript}>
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
                            field.s == 'first_name' || field.s == 'last_name'
                          }
                          type="text"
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
          {channels.map((channel) => (
            <div key={channel.channel_id} className="zetkin-joinform__field">
              <label>
                <input
                  defaultChecked={channel.prechecked}
                  name="__channel_subscriptions"
                  type="checkbox"
                  value={channel.channel_id}
                />{' '}
                {channel.title}
              </label>
            </div>
          ))}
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

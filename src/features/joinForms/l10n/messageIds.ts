import { m, makeMessages } from 'core/i18n/messages';

export default makeMessages('feat.joinForms', {
  defaultTitle: m('Untitled form'),
  deleteJoinForm: {
    success: m<{ title: string }>('{title} was deleted'),
    title: m('Delete join form'),
    warning: m<{ title: string }>('Are you sure you want to delete "{title}"?'),
  },
  embedding: {
    channelSubscriptionOptional: m<{ numChannels: number }>(
      '{numChannels, plural, =1 {You can subscribe to our newsletter} other {Select what you want to subscribe to}}'
    ),
    channelSubscriptionRequired: m<{ numChannels: number }>(
      '{numChannels, plural, =1 {} other {Select at least one to subscribe to}}'
    ),
    copyLink: m('Copy embed URL'),
    delete: m('Delete'),
    formSubmitted: m('Form submitted'),
    linkCopied: m('Embed URL copied.'),
    missingChannelSubscription: m(
      'Select at least one email channel to subscribe to.'
    ),
    openLink: m('Visit now'),
    submitButton: m('Submit'),
    submitError: m('There was an error submitting the form, please try again!'),
  },
  formPane: {
    channels: {
      empty: m('There are no email channels in this organization yet.'),
      requiredHelperText: m(
        'You cannot remove the last channel if subscribing to at least one channel is required.'
      ),
      selectLabel: m('Subscribe to email channels'),
      untitled: m('Untitled channel'),
    },
    error: {
      archivedChannelError: {
        buttonLabel: m('Make subscribing optional'),
        descriptionPart1: m(
          'You have archived the only email channel that was in this form, but the form requires the person filling it in to subscribe to at least one email channel to be able to submit.'
        ),
        descriptionPart2: m(
          'To solve this, either add at least one email channel to subscribe to, or make it optional to subscribe.'
        ),
        title: m('This join form is invalid'),
      },
      updateError: {
        description: m(
          'There was an error updating the join form, please reload the page and try again'
        ),
      },
    },
    labels: {
      addField: m('Add field'),
      description: m('Description'),
      requireEmailVerification: m('Require e-mail verification'),
      shareWithSuborgs: m('Share with sub-organizations'),
      subscriptionRequiredlLabel: m(
        'Require subscribing to at least one channel'
      ),
      title: m('Title'),
    },
    title: m('Edit form'),
  },
  forms: m('Forms'),
  states: {
    accepted: m('Approved'),
    pending: m('Pending'),
  },
  status: m('Status'),
  submissionList: {
    approveButton: m('Approve'),
    firstName: m('First name'),
    form: m('Form'),
    lastName: m('Last name'),
    noFilteringResults: m('Your filtering yielded no results.'),
    rejectButton: m('Reject'),
    timestamp: m('Timestamp'),
  },
  submissionPane: {
    allForms: m('All forms'),
    allStatuses: m('All'),
    approveButton: m('Approve'),
    channels: {
      title: m('Email channel subscriptions'),
    },
    form: m('Form'),
    rejectButton: m('Reject'),
  },
  submissionVerifiedPage: {
    h: m('Thank you!'),
    info: m<{ org: string }>(
      'Your submission has been verified and organizers in {org} will review it shortly.'
    ),
  },
  submitToken: {
    copySubmitToken: m('Copy submit token'),
    submitTokenCopied: m('Submit token copied.'),
  },
});

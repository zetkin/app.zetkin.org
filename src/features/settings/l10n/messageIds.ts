import { m, makeMessages } from 'core/i18n/messages';

export default makeMessages('feat.settings', {
  email: {
    channels: {
      addChannel: m('Create new channel'),
      archiveDialog: {
        archiveButton: m('Archive'),
        archiveErrorMessage: m(
          'Something went wrong when archiving the channel, please try again!'
        ),
        archiveSuccessMessage: m<{ title: string }>(
          'Email channel {title} was archived!'
        ),
        cancelButton: m('Cancel'),
        description: m(
          'Archiving a channel will make it inaccessible for future use in emails. Are you sure you want to archive this channel?'
        ),
        title: m('Archive channel'),
      },
      createDialog: {
        cancelButton: m('Cancel'),
        channelDescriptionLabel: m('Description'),
        channelTitleLabel: m('Title'),
        channelVisibilityLabel: m('Visibility'),
        createButton: m('Create'),
        createErrorMessage: m(
          'Something went wrong when creating the channel, please try again!'
        ),
        createSuccessMessage: m<{ title: string }>(
          'Email channel {title} was created!'
        ),
        emailErrorMessage: m('Email is invalid'),
        emailInputLabel: m('Email'),
        senderInputLabel: m('Name'),
        title: m('Create channel'),
      },
      list: {
        edit: m('Edit'),
        headers: {
          email: m('Email'),
          name: m('Name'),
          title: m('Title'),
          visibility: m('Visibility'),
        },
        untitledChannel: m('Untitled channel'),
      },
      overview: {
        description: m(
          'These are the channels that you can select as sender when you create an email.'
        ),
        title: m('Channels'),
      },
      updateDialog: {
        archiveButton: m('Archive'),
        cancelButton: m('Cancel'),
        channelDescriptionLabel: m('Description'),
        channelTitleLabel: m('Title'),
        channelVisibilityDescription: m(
          'When unchecked, the channel is only visible in the email settings of people who have received an email from it.'
        ),
        channelVisibilityLabel: m('Show channel to everyone'),
        emailInputLabel: m('Email'),
        saveButton: m('Save'),
        senderInputLabel: m('Name'),
        title: m('Edit channel'),
        updateErrorMessage: m(
          'Something went wrong when updating the channel, please try again!'
        ),
        updateSuccessMessage: m<{ title: string }>(
          'Email channel {title} was updated!'
        ),
      },
      visibilityLabel: {
        public: m('Everyone'),
        recipient_only: m('Recipients'),
      },
    },
    themes: {
      addTheme: m('Create new theme'),
      delete: {
        action: m('Delete'),
        confirmDialog: {
          confirmButton: m<{ themeId: number }>('Yes, delete Theme {themeId}'),
          title: m<{ themeId: number }>('Delete Theme {themeId}?'),
          warningText: m<{ themeId: number }>(
            'Are you sure you want to delete Theme {themeId}? It cannot be undone.'
          ),
        },
      },
      duplicateTheme: m('Duplicate theme'),
      overview: {
        description: m(
          'A theme sets the overall look and layout of your emails, from colours and fonts to spacing, buttons and content blocks.'
        ),
        title: m('Themes'),
      },
      themeCard: {
        duplicate: m('Duplicate'),
        edit: m('Edit'),
        title: m<{ themeId: number }>('Theme {themeId}'),
      },
      themeEditor: {
        jsonError: m('Invalid JSON'),
        previewTitle: m('Preview'),
        saveButton: m('Save'),
        tabs: {
          block: m('Block'),
          css: m('CSS'),
          frame: m('Frame'),
        },
        title: m<{ themeId: number }>('Theme {themeId}'),
      },
      themePreview: {
        button: m('Register here'),
        heading: {
          paragraphPart1: m('Hello'),
          paragraphPart2: m(
            'We are pleased to invite you to a panel on May 1st'
          ),
          paragraphPart3: m('Here is what to expect:'),
        },
        paragraph: {
          paragraph1: m(
            'A specter is haunting Europe—the specter of Communism. All the powers of old Europe have entered into a holy alliance to exorcise this specter; Pope and Czar, Metternich and Guizot, French radicals and German police spies.'
          ),
          paragraph2: m(
            'Where is the party in opposition that has not been decried as Communistic by its opponents in power? Where the opposition that has not hurled back the branding reproach of Communism, against the more advanced opposition parties, as well as against its reactionary adversaries?'
          ),
          paragraph3: m('Two things result from this fact:'),
          paragraph4: m(
            'Communism is already acknowledged by all European powers to be in itself a power.'
          ),
          paragraph5: m(
            'It is high time that Communists should openly, in the face of the whole world, publish their views, their aims, their tendencies, and meet this nursery tale of the Specter of Communism with a Manifesto of the party itself.'
          ),
          paragraph6: m('To read the full manifesto, click '),
          paragraph7: m('here'),
        },
      },
      title: m('Themes'),
      unsavedChanges: {
        confirmLeaving: m('Leave without saving'),
        warning: m('You have unsaved changes, are you sure you want to leave?'),
      },
    },
  },
  fields: {
    access: {
      onlyThisOrg: m('Only this organization'),
      suborgRead: m('Suborganizations can see'),
      suborgReadAndWrite: m('Suborganizations can edit'),
    },
    accessTypes: {
      onlyThisOrg: m('No'),
      suborgRead: m('Yes, they can see the data'),
      suborgReadAndWrite: m('Yes, they can both see and edit the data'),
    },
    confirmDeletion: {
      confirmButton: m<{ fieldTitle: string }>('Yes, delete {fieldTitle}'),
      title: m<{ fieldTitle: string }>('Delete {fieldTitle}?'),
      warningText: m<{ fieldTitle: string }>(
        'Are you sure you want to delete {fieldTitle}? This cannot be undone.'
      ),
    },
    create: {
      accessInput: m('Share with suborganizations?'),
      accessInputHelper: m(
        'Admins in this organization will always be able to both see and edit this data on people.'
      ),
      createButton: m('Create'),
      errorMessage: m(
        'There was an unexpected error when creating the field, please try again. If it keeps failing, contact support.'
      ),
      optionsInput: m('Options (comma separated)'),
      slugInput: m('Slug'),
      slugInputHelper: m(
        'Slugs must be unique and only consist of a-z, 0-9 and _'
      ),
      title: m('Create new field'),
      titleInput: m('Title'),
      typeInput: m('Type'),
    },
    customFieldTypes: {
      date: m('Date'),
      enum: m('Options'),
      json: m('JSON'),
      lnglat: m('Longitude & latitude'),
      text: m('Text'),
      url: m('URL'),
    },
    edit: {
      cancelButton: m('Cancel'),
      deleteButton: m('Delete field'),
      errorMessage: m('Field could not be updated.'),
      optionsInput: m('Options (comma separated)'),
      saveButton: m('Save'),
      slugInput: m('Slug'),
      title: m<{ fieldTitle: string }>('Editing {fieldTitle}'),
      titleInput: m('Title'),
      typeInput: m('Type'),
    },
    errors: {
      400: m(
        'This field could not be saved. Please check the slug and options.'
      ),
      409: m('This slug is already in use. Please choose a different one.'),
    },
    list: {
      editButton: m('Edit'),
      headers: {
        access: m('Access'),
        slug: m('Slug'),
        title: m('Title'),
        type: m('Type'),
      },
      title: m('Fields'),
    },
  },
  officials: {
    addPerson: {
      addAdmin: m('Add administrator'),
      addOrganizer: m('Add organizer'),
      administrators: m('administrators'),
      alreadyInList: m('Already in list'),
      organizers: m('organizers'),
      placeholder: m<{ list: string }>('Type to add person to {list}'),
    },
    administrators: {
      columns: {
        name: m('Name'),
      },
      description: m(
        'Administrators have full access to creating, editing and deleting any type of content.'
      ),
      empty: m('You have not added any administrators yet.'),
      roleInheritance: m('Administrator in'),
      title: m('Administrators'),
    },
    organizers: {
      columns: {
        inheritance: m('Role inheritance'),
        name: m('Name'),
      },
      description: m(
        'Organizers have enough privileges to do things like organizing projects and managing existing call assignments.'
      ),
      empty: m('You have not added any organizers yet.'),
      roleInheritance: m('Organizer in'),
      title: m('Organizers'),
    },

    tableButtons: {
      demote: m('Demote'),
      promote: m('Promote'),
      remove: m('Remove'),
    },
    urlCard: {
      linkToPub: m('Link to public organization'),
      subTitle: m(
        'Users must connect to the organization before they can access Zetkin as officials.'
      ),
    },
    you: m('You'),
  },
  pageTitles: {
    access: m('Access settings'),
    email: m('Email settings'),
    fields: m('Field settings'),
    theme: m<{ themeId: number }>('Theme {themeId}'),
  },
  settingsLayout: {
    access: m('Access'),
    email: m('Email'),
    fields: m('Fields'),
    title: m('Settings'),
  },
});

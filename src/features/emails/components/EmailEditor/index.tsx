import dynamic from 'next/dynamic';
import {
  Alert,
  Box,
  Divider,
  FormControl,
  TextField,
  Tooltip,
  useTheme,
} from '@mui/material';
import EditorJS, { OutputBlockData, OutputData } from '@editorjs/editorjs';
import { FC, useEffect, useRef, useState } from 'react';
import { InfoOutline } from '@mui/icons-material';

import editorjsBlocksToZetkinBlocks from 'features/emails/utils/editorjsBlocksToZetkinBlocks';
import EmailSettings from './EmailSettings';
import messageIds from 'features/emails/l10n/messageIds';
import { Msg, useMessages } from 'core/i18n';
import zetkinBlocksToEditorjsBlocks from 'features/emails/utils/zetkinBlocksToEditorjsBlocks';
import { ZetkinEmail, ZetkinEmailPostBody } from 'utils/types/zetkin';
import useDebounce from 'utils/hooks/useDebounce';

const EmailEditorFrontend = dynamic(() => import('./EmailEditorFrontend'), {
  ssr: false,
});

interface EmailEditorProps {
  email: ZetkinEmail;
  onSave: (email: Partial<ZetkinEmailPostBody>) => void;
}

const EmailEditor: FC<EmailEditorProps> = ({ email, onSave }) => {
  const theme = useTheme();
  const messages = useMessages(messageIds);
  const apiRef = useRef<EditorJS | null>(null);
  const [selectedBlockIndex, setSelectedBlockIndex] = useState(0);
  const [subject, setSubject] = useState(email.subject || '');

  const zetkinInitialContent = email.content
    ? JSON.parse(email.content)
    : { blocks: [] };

  const initialContent = zetkinBlocksToEditorjsBlocks(
    zetkinInitialContent.blocks
  );

  const [content, setContent] = useState<OutputData>({
    blocks: initialContent,
  });

  const blocksRef = useRef<OutputBlockData[]>();

  const now = new Date();
  const readOnly =
    !!email.published || (!!email.published && new Date(email.published) > now);

  useEffect(() => {
    if (
      blocksRef.current !== undefined &&
      blocksRef.current.length < content.blocks.length
    ) {
      for (let i = 0; i < blocksRef.current.length; i++) {
        const block = blocksRef.current[i];
        if (block.id != content.blocks[i].id) {
          setSelectedBlockIndex(i);
          break;
        }
      }
    }
    blocksRef.current = content.blocks;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content.blocks.length]);

  const debouncedFinishedTyping = useDebounce(async (value: string) => {
    onSave({ subject: value });
  }, 400);

  return (
    <Box display="flex" flexDirection="column" height="100%">
      {readOnly && (
        <Alert severity="info">
          <Msg id={messageIds.editor.readOnlyModeInfo} />
        </Alert>
      )}
      <Box display="flex" height="100%">
        <Box flex={1} sx={{ overflowY: 'auto' }}>
          <Box mx={2}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                paddingY: 2,
              }}
            >
              <Box sx={{ alignItems: 'center', display: 'flex', gap: 1 }}>
                <FormControl fullWidth sx={{ flex: 2 }}>
                  <TextField
                    disabled
                    fullWidth
                    label={messages.editor.header.fromInputLabel()}
                    size="small"
                    value={`${email.config.sender_name} (${email.config.sender_email})`}
                  />
                </FormControl>
                <Tooltip title={messages.editor.header.senderInfo()}>
                  <InfoOutline />
                </Tooltip>
              </Box>
              <TextField
                disabled={readOnly}
                fullWidth
                label={messages.editor.header.subjectInputLabel()}
                onChange={(event) => {
                  setSubject(event.target.value);
                  debouncedFinishedTyping(event.target.value);
                }}
                size="small"
                sx={{ flex: 3 }}
                value={subject}
              />
            </Box>
            <Divider />
          </Box>
          <EmailEditorFrontend
            apiRef={apiRef}
            initialContent={{ blocks: initialContent }}
            onSave={(newContent: OutputData) => {
              setContent(newContent);
              onSave({
                content: JSON.stringify({
                  blocks: editorjsBlocksToZetkinBlocks(newContent.blocks),
                }),
              });
            }}
            onSelectBlock={(selectedBlockIndex: number) => {
              setSelectedBlockIndex(selectedBlockIndex);
            }}
            readOnly={readOnly}
            theme={email.theme}
          />
        </Box>
        <Box
          sx={{
            borderLeft: `1px solid ${theme.palette.grey[300]}`,
            overflowY: 'auto',
          }}
          width="33%"
        >
          <EmailSettings
            apiRef={apiRef}
            blocks={content.blocks}
            readOnly={readOnly}
            selectedBlockIndex={selectedBlockIndex}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default EmailEditor;

import { Close } from '@mui/icons-material';
import { Box, IconButton } from '@mui/material';
import { FC, ReactNode } from 'react';

interface PaneProps {
  children: ReactNode;
  onClose: () => void;
}

const Pane: FC<PaneProps> = ({ children, onClose }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        maxHeight: '100%',
        position: 'relative',
      }}
    >
      <Box
        sx={(theme) => ({
          backgroundColor: theme.palette.background.paper,
          borderRadius: '100%',
          position: 'absolute',
          right: 8,
          top: 8,
          zIndex: 1000,
        })}
      >
        <IconButton onClick={() => onClose()}>
          <Close />
        </IconButton>
      </Box>
      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          padding: 2,
        }}
      >
        {children}
      </Box>
    </Box>
  );
};

export default Pane;

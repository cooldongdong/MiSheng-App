import PropTypes from 'prop-types';
import { Box } from '@mui/material';
import { INK } from './art/palette';

// 瀏覽器（或終端機，dark）的外框：上面一條網址列，下面是內容。
// 「兩種開始的方式」和「邊做邊玩」共用。
const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';

const Window = ({ dark, title, children, bodySx }) => (
  <Box
    sx={{
      borderRadius: '14px',
      overflow: 'hidden',
      border: '1px solid',
      borderColor: dark ? INK.ink : 'divider',
      bgcolor: dark ? INK.ink : 'background.paper',
      boxShadow: '0 24px 50px -30px rgba(38,50,56,.55)',
      rotate: '1deg',
    }}
  >
    <Box
      sx={{
        px: 1.5,
        py: 1,
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        bgcolor: dark ? 'rgba(255,255,255,.06)' : 'action.hover',
        borderBottom: '1px solid',
        borderColor: dark ? 'rgba(255,255,255,.08)' : 'divider',
      }}
    >
      <Box
        sx={{
          flex: 1,
          px: 1.25,
          py: 0.35,
          borderRadius: 99,
          fontFamily: MONO,
          fontSize: '0.72rem',
          color: dark ? INK.line : 'text.secondary',
          bgcolor: dark ? 'transparent' : 'background.paper',
          textAlign: dark ? 'center' : 'left',
          overflow: 'hidden',
          whiteSpace: 'nowrap',
          textOverflow: 'ellipsis',
        }}
      >
        {title}
      </Box>
    </Box>
    <Box sx={{ p: { xs: 2, sm: 3 }, minHeight: { xs: 220, sm: 280 }, display: 'flex', flexDirection: 'column', justifyContent: 'center', ...bodySx }}>
      {children}
    </Box>
  </Box>
);
Window.propTypes = { dark: PropTypes.bool, title: PropTypes.string, children: PropTypes.node, bodySx: PropTypes.object };

export default Window;

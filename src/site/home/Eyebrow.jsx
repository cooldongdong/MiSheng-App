import PropTypes from 'prop-types';
import { Box } from '@mui/material';
import { labelOf } from './sections';

// 每一段開頭、大標題上面那顆小標籤：「● 運作方式」。字取自 sections.js，跟頂部導覽列同一份
const Eyebrow = ({ section, sx }) => (
  <Box
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 0.875,
      px: 1.5,
      py: 0.5,
      mb: 2,
      borderRadius: 99,
      border: '1px solid',
      borderColor: 'divider',
      bgcolor: 'background.paper',
      fontSize: '0.8rem',
      fontWeight: 700,
      letterSpacing: '0.04em',
      color: 'text.secondary',
      ...sx,
    }}
  >
    <Box component="span" aria-hidden sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'secondary.main' }} />
    {labelOf(section)}
  </Box>
);
Eyebrow.propTypes = { section: PropTypes.string.isRequired, sx: PropTypes.object };

export default Eyebrow;

import { createTheme } from '@mui/material';

export const theme = createTheme({
  // Exposes the theme as CSS variables (--mui-palette-primary-main, ...) so CSS Modules can use it.
  cssVariables: true,
  palette: {
    primary: { main: '#1976d2' },
    background: { default: '#f5f5f5' },
  },
  shape: { borderRadius: 12 },
});

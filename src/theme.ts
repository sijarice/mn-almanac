import { createTheme, responsiveFontSizes } from '@mui/material';

// responsiveFontSizes scales headings (h1–h6) down on small screens, so the long date title fits on phones.
export const theme = responsiveFontSizes(
  createTheme({
    // Exposes the theme as CSS variables (--mui-palette-primary-main, ...) so CSS Modules can use it.
    cssVariables: true,
    palette: {
      primary: { main: '#1976d2' },
      background: { default: '#f5f5f5' },
    },
    shape: { borderRadius: 12 },
  }),
);

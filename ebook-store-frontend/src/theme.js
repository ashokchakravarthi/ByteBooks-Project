import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#6366f1' },
    background: { default: '#f7f8fc', paper: '#ffffff' },
  },
  shape: { borderRadius: 16 },
  components: {
    MuiButton: { styleOverrides: { root: { textTransform: 'none', borderRadius: 14 } } },
    MuiCard: { styleOverrides: { root: { borderRadius: 20, boxShadow: '0 10px 30px rgba(0,0,0,0.06)' } } }
  }
});
import { CssBaseline } from '@mui/material';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(undefined);

const sharedTypography = {
  fontFamily: [
    'Roboto',
    '-apple-system',
    'BlinkMacSystemFont',
    '"Segoe UI"',
    '"Helvetica Neue"',
    'Arial',
    'sans-serif',
  ].join(','),
  h1: { fontWeight: 300, fontSize: '2.5rem' },
  h2: { fontWeight: 400, fontSize: '2rem' },
  h3: { fontWeight: 700, fontSize: '1.95rem', lineHeight: 1.15 },
  h4: { fontWeight: 700, fontSize: '1.5rem', lineHeight: 1.2 },
  h5: { fontWeight: 700, fontSize: '1.25rem' },
  h6: { fontWeight: 500, fontSize: '1rem' },
};

const sharedComponents = (dark = false) => ({
  MuiButton: { styleOverrides: { root: { textTransform: 'none', borderRadius: 12, fontWeight: 600 } } },
  MuiCard: {
    styleOverrides: {
      root: {
        borderRadius: 14,
        boxShadow: dark ? '0 16px 36px rgba(0,0,0,0.26)' : '0 12px 32px rgba(17,24,39,0.06)',
        border: dark ? '1px solid rgba(255,255,255,0.06)' : '1px solid rgba(31,41,51,0.06)',
        backgroundImage: 'none',
      },
    },
  },
  MuiChip: { styleOverrides: { root: { borderRadius: 10, fontWeight: 500 } } },
});

const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1f4f46', light: '#4f7a72', dark: '#163b35', contrastText: '#ffffff' },
    secondary: { main: '#8b6f47', light: '#b0946d', dark: '#695233', contrastText: '#ffffff' },
    background: { default: '#f6f4ef', paper: '#ffffff' },
    text: { primary: '#1f2933', secondary: '#5f6c76' },
    divider: 'rgba(31, 41, 51, 0.08)',
  },
  typography: sharedTypography,
  components: sharedComponents(false),
});

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#7cb4a7', light: '#a7d0c6', dark: '#4d8176', contrastText: '#08120f' },
    secondary: { main: '#c7aa82', light: '#ddc4a5', dark: '#9b7b53', contrastText: '#0f1115' },
    background: { default: '#11161a', paper: '#182028' },
    text: { primary: '#f4f7f8', secondary: '#a7b3bc' },
    divider: 'rgba(244, 247, 248, 0.08)',
  },
  typography: sharedTypography,
  components: sharedComponents(true),
});

export function CustomThemeProvider({ children }) {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
    const savedTheme = localStorage.getItem('theme-mode');
    if (savedTheme) {
      setIsDarkMode(savedTheme === 'dark');
      return;
    }
    setIsDarkMode(window.matchMedia('(prefers-color-scheme: dark)').matches);
  }, []);

  useEffect(() => {
    if (isHydrated) {
      localStorage.setItem('theme-mode', isDarkMode ? 'dark' : 'light');
    }
  }, [isDarkMode, isHydrated]);

  const value = {
    isDarkMode: isHydrated ? isDarkMode : false,
    toggleTheme: () => setIsDarkMode((prev) => !prev),
    theme: isHydrated ? (isDarkMode ? darkTheme : lightTheme) : lightTheme,
    isHydrated,
  };

  return (
    <ThemeContext.Provider value={value}>
      <ThemeProvider theme={value.theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a Theme Provider');
  }
  return context;
}

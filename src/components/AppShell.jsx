import { Box, Container } from '@mui/material';
import Navigation from './Navigation';
import Footer from './Footer';

const sharedContainerSx = {
  width: '100%',
  maxWidth: '1160px',
  mx: 'auto',
  px: { xs: 3, sm: 5, md: 6, lg: 7 },
};

export default function AppShell({ children }) {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navigation />
      <Box component="main" sx={{ flex: 1, py: { xs: 4.5, md: 6.5 } }}>
        <Container maxWidth={false} sx={sharedContainerSx}>
          {children}
        </Container>
      </Box>
      <Footer />
    </Box>
  );
}

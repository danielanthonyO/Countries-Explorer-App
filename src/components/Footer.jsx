import { Box, Container, Stack, Typography } from '@mui/material';

const footerContainerSx = {
  width: '100%',
  maxWidth: '1400px',
  mx: 'auto',
  px: { xs: 3, sm: 5, md: 6, lg: 7 },
};

export default function Footer() {
  return (
    <Box component="footer" sx={{ borderTop: '1px solid', borderColor: 'divider', py: { xs: 4, md: 5 }, mt: 4 }}>
      <Container maxWidth={false} sx={footerContainerSx}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }}>
          <Typography variant="subtitle2">SONAK Countries Explorer</Typography>
          <Typography variant="body2" color="text.secondary">
            Explore countries, capitals, borders, saved countries, and your Supabase-backed dashboard.
          </Typography>
        </Stack>
      </Container>
    </Box>
  );
}

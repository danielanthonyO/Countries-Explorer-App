import { Alert, Box, Button, Card, CardContent, Grid, Stack, Typography } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { Link as RouterLink } from 'react-router-dom';
import PageHeader from '@/components/PageHeader';
import { useAuth } from '@/context/AuthContext';

export default function HomePage() {
  const { user, isSupabaseConfigured } = useAuth();

  return (
    <Stack spacing={4}>
      <PageHeader
        eyebrow="SONAK"
        title="Explore countries in a calmer, cleaner workspace"
        description="Lorem browse the directory, open detailed country pages, and keep your saved places together in a streamlined experience."
      />

      {!isSupabaseConfigured ? (
        <Alert severity="warning">
          Supabase environment variables are not configured in this workspace. The app still loads, but login and cloud-saved countries need valid Supabase keys.
        </Alert>
      ) : null}

      <Card className="app-section-card" sx={{ overflow: 'hidden', background: 'linear-gradient(135deg, rgba(31,79,70,0.10) 0%, rgba(139,111,71,0.10) 100%)' }}>
        <CardContent sx={{ p: { xs: 3, md: 4.5 } }}>
          <Grid container spacing={3} alignItems="center">
            <Grid size={{ xs: 12, md: 7 }}>
              <Stack spacing={2.25}>
                <Typography variant="overline" color="primary.main">Country explorer</Typography>
                <Typography variant="h3" sx={{ maxWidth: 620 }}>My starting point for browsing, saving, and revisiting countries.</Typography>
                <Typography color="text.secondary" sx={{ maxWidth: 620 }}>
                  Start with the public directory, then move into your saved collection and profile when you are signed in.
                </Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                  <Button component={RouterLink} to="/countries" variant="contained" endIcon={<ArrowForwardRoundedIcon />} sx={{ borderRadius: 2.5 }}>
                    Browse countries
                  </Button>
                  <Button component={RouterLink} to={user ? '/saved' : '/login'} variant="outlined" sx={{ borderRadius: 2.5 }}>
                    {user ? 'Open saved countries' : 'Sign in'}
                  </Button>
                </Stack>
              </Stack>
            </Grid>
            <Grid size={{ xs: 12, md: 5 }}>
              <Box sx={{ display: 'grid', gap: 1.25, p: { xs: 0, md: 1 } }}>
                {['Lorem simple dummy text', 'Public country directory', 'Embedded map view', 'Saved-country workflow'].map((item) => (
                  <Box key={item} sx={{ borderRadius: 2.5, px: 2, py: 1.5, bgcolor: 'background.paper', border: 1, borderColor: 'divider' }}>
                    <Typography fontWeight={600}>{item}</Typography>
                  </Box>
                ))}
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Stack>
  );
}

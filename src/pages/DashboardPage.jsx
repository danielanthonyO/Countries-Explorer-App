import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link as RouterLink } from 'react-router-dom';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import PublicRoundedIcon from '@mui/icons-material/PublicRounded';
import { Avatar, Box, Button, Card, CardContent, Chip, Divider, Grid, Stack, Typography } from '@mui/material';
import { useAuth } from '@/context/AuthContext';
import AccountSectionNav from '@/components/AccountSectionNav';
import PageHeader from '@/components/PageHeader';
import ProtectedRoute from '@/components/ProtectedRoute';
import { fetchSavedCountries } from '@/lib/features/savedCountries/savedCountriesSlice';
import { fetchCountries } from '@/lib/features/countries/countriesSlice';
import { getCountryDetailHref } from '@/lib/countryRoutes';

const quickActions = [
  { title: 'Browse countries', description: 'Search the full directory and open any country profile.', href: '/countries', icon: <PublicRoundedIcon fontSize="small" /> },
  { title: 'Saved countries', description: 'Review the countries you have already bookmarked.', href: '/saved', icon: <FavoriteBorderRoundedIcon fontSize="small" /> },
  { title: 'Profile', description: 'Update your name, avatar, and account details.', href: '/profile', icon: <PersonOutlineRoundedIcon fontSize="small" /> },
];

export default function DashboardPage() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const { items, status: savedStatus } = useSelector((state) => state.savedCountries);
  const countriesStatus = useSelector((state) => state.countries.status);
  const { profile } = useSelector((state) => state.profile);

  useEffect(() => {
    if (savedStatus === 'idle') dispatch(fetchSavedCountries());
    if (countriesStatus === 'idle') dispatch(fetchCountries());
  }, [dispatch, savedStatus, countriesStatus]);

  const displayName = profile?.display_name || user?.user_metadata?.name || user?.email || 'Account';

  return (
    <ProtectedRoute>
      <Stack spacing={3.5}>
        <PageHeader eyebrow="Dashboard" title="Welcome back" description="Lorem Ipsum has been the industry's standard dummy text, everything important stays in one place: your saved countries, your profile, and quick access back to the full directory." />
        <AccountSectionNav />
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, lg: 5 }}>
            <Card className="app-section-card" sx={{ height: '100%', background: 'linear-gradient(135deg, rgba(31,79,70,0.12) 0%, rgba(139,111,71,0.08) 100%)' }}>
              <CardContent sx={{ p: { xs: 3, md: 4 } }}>
                <Stack spacing={2.5}>
                  <Avatar src={user?.user_metadata?.avatar_url || undefined} alt={user?.email || 'User'} sx={{ width: 80, height: 80 }} />
                  <Stack spacing={0.75}>
                    <Typography variant="overline" color="primary.main">Account overview</Typography>
                    <Typography variant="h4">{displayName}</Typography>
                    <Typography color="text.secondary">{user?.email}</Typography>
                  </Stack>
                  <Divider />
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 6 }}><Box><Typography variant="h4">{items.length}</Typography><Typography color="text.secondary">Saved countries</Typography></Box></Grid>
                    <Grid size={{ xs: 6 }}><Box><Typography variant="h4">{profile ? 'Ready' : 'Set up'}</Typography><Typography color="text.secondary">Profile status</Typography></Box></Grid>
                  </Grid>
                  <Typography color="text.secondary">Use the quick actions to keep browsing, revisit saved countries, or refine your profile.</Typography>
                  <Button component={RouterLink} to="/profile" variant="contained" endIcon={<ArrowForwardRoundedIcon />} sx={{ borderRadius: 999, alignSelf: 'flex-start' }}>Manage profile</Button>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, lg: 7 }}>
            <Stack spacing={3}>
              <Grid container spacing={2.25}>
                {quickActions.map((action) => (
                  <Grid key={action.title} size={{ xs: 12, md: 4 }}>
                    <Card className="app-section-card" sx={{ height: '100%' }}>
                      <CardContent sx={{ p: 3 }}>
                        <Stack spacing={1.5}>
                          <Box sx={{ width: 42, height: 42, borderRadius: 2.5, display: 'grid', placeItems: 'center', bgcolor: 'action.hover', color: 'text.secondary' }}>{action.icon}</Box>
                          <Typography variant="h6">{action.title}</Typography>
                          <Typography variant="body2" color="text.secondary">{action.description}</Typography>
                          <Button component={RouterLink} to={action.href} variant="text" sx={{ alignSelf: 'flex-start', px: 0 }}>Open</Button>
                        </Stack>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>

              <Card className="app-section-card">
                <CardContent sx={{ p: { xs: 3, md: 3.5 } }}>
                  <Stack spacing={2.25}>
                    <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={1.5}>
                      <Stack spacing={0.5}>
                        <Typography variant="h5">Recent saved countries</Typography>
                        <Typography color="text.secondary">Jump back into the countries you saved most recently.</Typography>
                      </Stack>
                      <Button component={RouterLink} to="/saved" variant="outlined" sx={{ borderRadius: 999 }}>View all</Button>
                    </Stack>
                    <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                      {items.length ? items.slice(0, 8).map((item) => (
                        <Chip key={item.country_name} label={item.country_name} component={RouterLink} to={getCountryDetailHref({ country_name: item.country_name, cca3: item.country_data?.cca3, name: { common: item.country_name } })} clickable sx={{ borderRadius: 999 }} />
                      )) : <Typography color="text.secondary">No saved countries yet. Start by browsing the directory.</Typography>}
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            </Stack>
          </Grid>
        </Grid>
      </Stack>
    </ProtectedRoute>
  );
}

import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link as RouterLink } from 'react-router-dom';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import BookmarkBorderRoundedIcon from '@mui/icons-material/BookmarkBorderRounded';
import { Alert, Button, Card, CardActions, CardContent, Chip, Grid, IconButton, Skeleton, Stack, Typography } from '@mui/material';
import PageHeader from '@/components/PageHeader';
import AccountSectionNav from '@/components/AccountSectionNav';
import ProtectedRoute from '@/components/ProtectedRoute';
import { fetchSavedCountries, removeSavedCountry } from '@/lib/features/savedCountries/savedCountriesSlice';
import { getCountryDetailHref } from '@/lib/countryRoutes';

export default function SavedPage() {
  const dispatch = useDispatch();
  const { items, status, error } = useSelector((state) => state.savedCountries);

  useEffect(() => {
    if (status === 'idle') dispatch(fetchSavedCountries());
  }, [dispatch, status]);

  return (
    <ProtectedRoute>
      <Stack spacing={3.5}>
        <PageHeader eyebrow="Saved countries" title="Your saved countries" description="Lorem review, reopen, and remove saved countries here without changing your Supabase-backed favourites flow lorem Ipsum has been the industry's standard dummy text." />
        <AccountSectionNav />
        {error ? <Alert severity="error">{error}</Alert> : null}

        {!items.length && status !== 'loading' ? (
          <Card className="app-section-card" sx={{ maxWidth: 760 }}>
            <CardContent sx={{ p: { xs: 3, md: 4 } }}>
              <Stack spacing={1.75} alignItems="flex-start">
                <BookmarkBorderRoundedIcon color="action" />
                <Typography variant="h5">No saved countries yet</Typography>
                <Typography color="text.secondary">Start exploring the directory and save countries you want to revisit later.</Typography>
                <Button component={RouterLink} to="/countries" variant="contained" sx={{ borderRadius: 2.5 }}>Browse countries</Button>
              </Stack>
            </CardContent>
          </Card>
        ) : null}

        <Grid container spacing={2.25}>
          {(status === 'loading' ? Array.from({ length: 6 }) : items).map((item, index) => {
            if (status === 'loading') {
              return <Grid key={index} size={{ xs: 12, sm: 6, lg: 4 }}><Card className="app-section-card" sx={{ p: 2.25 }}><Skeleton height={30} width="60%" /><Skeleton height={22} width="44%" sx={{ mb: 1 }} /><Skeleton height={22} width="55%" /><Skeleton height={22} width="68%" sx={{ mb: 2 }} /><Skeleton variant="rounded" height={40} width={120} /></Card></Grid>;
            }

            const country = item.country_data;
            return (
              <Grid key={item.country_name} size={{ xs: 12, sm: 6, lg: 4 }}>
                <Card className="app-section-card" sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardContent sx={{ flex: 1, p: { xs: 2.75, md: 3 } }}>
                    <Stack spacing={2}>
                      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
                        <div>
                          <Typography variant="h5">{item.country_name}</Typography>
                          <Typography color="text.secondary">{country?.capital?.[0] || 'No capital listed'}</Typography>
                        </div>
                        <Chip size="small" label={country?.region || 'Unknown region'} sx={{ borderRadius: 2 }} />
                      </Stack>
                      <Stack spacing={0.75}>
                        <Typography variant="body2" color="text.secondary">Population: {country?.population?.toLocaleString?.() || 'N/A'}</Typography>
                        <Typography variant="body2" color="text.secondary">Timezones: {country?.timezones?.slice?.(0, 2)?.join(', ') || 'N/A'}</Typography>
                      </Stack>
                    </Stack>
                  </CardContent>
                  <CardActions sx={{ px: 2.5, pb: 2.5, justifyContent: 'space-between' }}>
                    <Button component={RouterLink} to={getCountryDetailHref({ country_name: item.country_name, cca3: country?.cca3, name: { common: item.country_name } })} variant="outlined" sx={{ borderRadius: 2.5 }}>View details</Button>
                    <IconButton aria-label="remove saved country" onClick={() => dispatch(removeSavedCountry(item.country_name))}><DeleteOutlineIcon /></IconButton>
                  </CardActions>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      </Stack>
    </ProtectedRoute>
  );
}

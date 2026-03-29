import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Alert, Box, Card, CardActionArea, CardContent, Chip, Grid, Skeleton, Stack, TextField, Typography } from '@mui/material';
import { fetchCountries } from '@/lib/features/countries/countriesSlice';
import { fetchSavedCountries } from '@/lib/features/savedCountries/savedCountriesSlice';
import PageHeader from '@/components/PageHeader';
import SaveCountryButton from '@/components/SaveCountryButton';
import { getCountryDetailHref } from '@/lib/countryRoutes';

export default function CountriesPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { countries, status, error } = useSelector((state) => state.countries);
  const savedStatus = useSelector((state) => state.savedCountries.status);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (status === 'idle') dispatch(fetchCountries());
  }, [dispatch, status]);

  useEffect(() => {
    if (savedStatus === 'idle') dispatch(fetchSavedCountries());
  }, [dispatch, savedStatus]);

  const filteredCountries = useMemo(() => {
    if (!query.trim()) return countries;
    const normalized = query.trim().toLowerCase();
    return countries.filter((country) => [country.name?.common, country.region, country.capital?.[0]].filter(Boolean).some((value) => value.toLowerCase().includes(normalized)));
  }, [countries, query]);

  return (
    <Stack spacing={3.5}>
      <PageHeader eyebrow="Explore" title="Countries" description="Browse every country, then open the detail page for borders, capital coordinates, and saved-country actions backed by Supabase." />

      <Box sx={{ maxWidth: 980, mx: 'auto', mb: { xs: 0.5, md: 1 } }}>
        <TextField fullWidth value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by country, region, or capital" variant="outlined" sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5, backgroundColor: (theme) => theme.palette.mode === 'dark' ? '#0f172a' : theme.palette.background.paper }, '& .MuiOutlinedInput-input': { px: 2, py: 1.6, fontSize: '1rem' } }} />
      </Box>

      {status === 'failed' ? <Alert severity="error">{error}</Alert> : null}

      <Grid container spacing={{ xs: 2, md: 2.25 }} sx={{ alignItems: 'stretch' }}>
        {(status === 'loading' ? Array.from({ length: 8 }) : filteredCountries).map((country, index) => {
          if (status === 'loading') {
            return (
              <Grid key={index} size={{ xs: 12, sm: 6, lg: 3 }}>
                <Card className="app-section-card" sx={{ p: 2 }}>
                  <Skeleton variant="rectangular" height={170} sx={{ borderRadius: 2.5, mb: 2 }} />
                  <Skeleton height={30} width="72%" />
                  <Skeleton height={22} width="60%" />
                  <Skeleton height={22} width="52%" />
                </Card>
              </Grid>
            );
          }

          return (
            <Grid key={country.cca3} size={{ xs: 12, sm: 6, lg: 3 }}>
              <Card className="app-section-card" sx={{ height: '100%', position: 'relative', transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease', '&:hover': { transform: 'translateY(-4px)', borderColor: 'primary.main', boxShadow: (theme) => theme.palette.mode === 'dark' ? '0 14px 30px rgba(0,0,0,0.28)' : '0 12px 28px rgba(31,41,51,0.08)' } }}>
                <Box sx={{ position: 'relative', height: '100%' }}>
                  <Box sx={{ position: 'absolute', top: 8, right: 8, zIndex: 2 }}><SaveCountryButton country={country} /></Box>
                  <CardActionArea onClick={() => navigate(getCountryDetailHref(country))} sx={{ height: '100%' }}>
                    <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.75, height: '100%', p: 2.25 }}>
                      <Chip size="small" label={country.region || 'Unknown region'} sx={{ borderRadius: 2, alignSelf: 'flex-start' }} />
                      <Box sx={{ width: '100%', height: 150, borderRadius: 2, overflow: 'hidden', backgroundColor: 'action.hover' }}>
                        <img src={country.flags?.svg || country.flags?.png} alt={country.flags?.alt || country.name?.common || 'Country flag'} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                      </Box>
                      <Stack spacing={0.5}>
                        <Typography variant="h6" sx={{ fontWeight: 700 }}>{country.name?.common}</Typography>
                        <Typography variant="body2" color="text.secondary">Capital: {country.capital?.[0] || 'N/A'}</Typography>
                        <Typography variant="body2" color="text.secondary">Population: {country.population?.toLocaleString?.() || 'N/A'}</Typography>
                      </Stack>
                    </CardContent>
                  </CardActionArea>
                </Box>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Stack>
  );
}

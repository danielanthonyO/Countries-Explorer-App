import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import { Alert, Box, Button, Card, CardContent, Chip, Divider, Grid, Stack, Typography } from '@mui/material';
import PageHeader from '@/components/PageHeader';
import SaveCountryButton from '@/components/SaveCountryButton';
import { clearSelectedCountry, fetchCountries, fetchCountryDetails, selectCountryFromSlug } from '@/lib/features/countries/countriesSlice';
import { getCountryDetailHref } from '@/lib/countryRoutes';

const listValue = (value, fallback = 'N/A') => {
  if (!value) return fallback;
  if (Array.isArray(value)) return value.join(', ');
  if (typeof value === 'object') return Object.values(value).join(', ');
  return String(value);
};

export default function CountryDetailPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { slug } = useParams();
  const { countries, selectedCountry, status, error } = useSelector((state) => state.countries);

  useEffect(() => {
    if (status === 'idle') dispatch(fetchCountries());
  }, [dispatch, status]);

  useEffect(() => {
    if (countries.length && slug) {
      dispatch(selectCountryFromSlug(slug));
      dispatch(fetchCountryDetails(slug));
    }

    return () => dispatch(clearSelectedCountry());
  }, [countries, slug, dispatch]);

  const borderingCountries = useMemo(() => {
    if (!selectedCountry?.borders?.length) return [];
    return countries.filter((country) => selectedCountry.borders.includes(country.cca3));
  }, [countries, selectedCountry]);

  if (status === 'loading' || (status === 'succeeded' && !selectedCountry && !error)) {
    return <Box sx={{ minHeight: '50vh', display: 'grid', placeItems: 'center' }}><Typography>Loading country details...</Typography></Box>;
  }

  if (status === 'failed') {
    return <Alert severity="error">{error}</Alert>;
  }

  if (!selectedCountry) {
    return (
      <Stack spacing={2}>
        <Alert severity="warning">Country not found.</Alert>
        <Button variant="outlined" startIcon={<ArrowBackRoundedIcon />} onClick={() => navigate('/countries')} sx={{ alignSelf: 'flex-start' }}>
          Back to countries
        </Button>
      </Stack>
    );
  }

  const currencies = selectedCountry.currencies ? Object.values(selectedCountry.currencies).map((currency) => `${currency.name}${currency.symbol ? ` (${currency.symbol})` : ''}`).join(', ') : 'N/A';

  return (
    <Stack spacing={3.5}>
      <Button variant="outlined" startIcon={<ArrowBackRoundedIcon />} onClick={() => navigate('/countries')} sx={{ borderRadius: 999, alignSelf: 'flex-start' }}>
        Back to countries
      </Button>

      <PageHeader eyebrow={selectedCountry.region} title={selectedCountry.name?.common || 'Country details'} description="Country details, map links, bordering countries, and saved-country actions all stay available in the React Router version." />

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 5 }}>
          <Card className="app-section-card" sx={{ height: '100%' }}>
            <CardContent sx={{ p: { xs: 3, md: 4 } }}>
              <Stack spacing={2.5}>
                <Box sx={{ borderRadius: 3, overflow: 'hidden', border: '1px solid', borderColor: 'divider' }}>
                  <img src={selectedCountry.flags?.svg || selectedCountry.flags?.png} alt={selectedCountry.flags?.alt || selectedCountry.name?.common || 'Country flag'} style={{ width: '100%', display: 'block' }} />
                </Box>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="h4">{selectedCountry.name?.common}</Typography>
                  <SaveCountryButton country={selectedCountry} />
                </Stack>
                <Typography color="text.secondary">{selectedCountry.name?.official}</Typography>
                <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                  <Chip label={selectedCountry.subregion || 'No subregion'} />
                  <Chip label={`Capital: ${selectedCountry.capital?.[0] || 'N/A'}`} />
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 7 }}>
          <Card className="app-section-card">
            <CardContent sx={{ p: { xs: 3, md: 4 } }}>
              <Grid container spacing={2.5}>
                {[
                  ['Population', selectedCountry.population?.toLocaleString?.() || 'N/A'],
                  ['Area', selectedCountry.area ? `${selectedCountry.area.toLocaleString()} km²` : 'N/A'],
                  ['Languages', listValue(selectedCountry.languages)],
                  ['Currencies', currencies],
                  ['Timezones', listValue(selectedCountry.timezones)],
                  ['Coordinates', selectedCountry.latlng ? `${selectedCountry.latlng[0]}, ${selectedCountry.latlng[1]}` : 'N/A'],
                ].map(([label, value]) => (
                  <Grid key={label} size={{ xs: 12, sm: 6 }}>
                    <Box>
                      <Typography variant="overline" color="text.secondary">{label}</Typography>
                      <Typography>{value}</Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>

              <Divider sx={{ my: 3 }} />

              <Stack spacing={1.5}>
                <Typography variant="h6">Map and bordering countries</Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                  {selectedCountry.maps?.googleMaps ? (
                    <Button component="a" href={selectedCountry.maps.googleMaps} target="_blank" rel="noreferrer" variant="contained" endIcon={<OpenInNewRoundedIcon />} sx={{ borderRadius: 999 }}>
                      Open Google Maps
                    </Button>
                  ) : null}
                  {selectedCountry.maps?.openStreetMaps ? (
                    <Button component="a" href={selectedCountry.maps.openStreetMaps} target="_blank" rel="noreferrer" variant="outlined" endIcon={<OpenInNewRoundedIcon />} sx={{ borderRadius: 999 }}>
                      Open OpenStreetMap
                    </Button>
                  ) : null}
                </Stack>
                <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                  {borderingCountries.length ? borderingCountries.map((country) => (
                    <Chip key={country.cca3} label={country.name.common} clickable onClick={() => navigate(getCountryDetailHref(country))} sx={{ borderRadius: 999 }} />
                  )) : <Typography color="text.secondary">This country has no bordering countries listed.</Typography>}
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Stack>
  );
}

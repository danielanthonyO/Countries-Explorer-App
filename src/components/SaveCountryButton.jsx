import { Favorite, FavoriteBorder } from '@mui/icons-material';
import { IconButton, Tooltip } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from '@/context/AuthContext';
import { getCountryDetailHref } from '@/lib/countryRoutes';
import { isSupabaseConfigured } from '@/lib/supabase/supabase';
import { removeSavedCountry, saveCountry } from '@/lib/features/savedCountries/savedCountriesSlice';

export default function SaveCountryButton({ country }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const savedItems = useSelector((state) => state.savedCountries.items);

  const countryName = country?.name?.common || country?.country_name;
  const isSaved = savedItems.some((item) => item.country_name === countryName);

  const handleToggle = (event) => {
    event.stopPropagation();
    event.preventDefault();

    if (isSupabaseConfigured && !user) {
      const nextPath = location.pathname?.startsWith('/countries/') ? location.pathname : getCountryDetailHref(country);
      navigate(`/login?next=${encodeURIComponent(nextPath)}`);
      return;
    }

    if (isSaved) {
      dispatch(removeSavedCountry(countryName));
      return;
    }

    dispatch(saveCountry(country));
  };

  return (
    <Tooltip title={isSaved ? 'Remove from saved countries' : 'Save country'}>
      <IconButton onClick={handleToggle} aria-label="save country" color={isSaved ? 'error' : 'default'}>
        {isSaved ? <Favorite /> : <FavoriteBorder />}
      </IconButton>
    </Tooltip>
  );
}

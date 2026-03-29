import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';
import { slugifyCountryName, getCountryCodeFromParam } from '@/lib/countryRoutes';

const listApi = 'https://restcountries.com/v3.1/all?fields=name,flags,population,currencies,capital,languages,region,subregion,borders,cca3';
const detailFields = 'name,flags,population,currencies,capital,languages,region,subregion,area,timezones,borders,maps,latlng,cca3';

export const fetchCountries = createAsyncThunk('countries/fetchCountries', async () => {
  const response = await axios.get(listApi);
  return response.data.sort((a, b) => a.name.common.localeCompare(b.name.common));
});


export const fetchCountryDetails = createAsyncThunk(
  'countries/fetchCountryDetails',
  async (slug, { getState, rejectWithValue }) => {
    const countries = getState().countries.countries;
    const matchedCountry = findCountryBySlug(countries, slug);

    if (!matchedCountry?.cca3) {
      return rejectWithValue('Country not found.');
    }

    try {
      const response = await axios.get(
        `https://restcountries.com/v3.1/alpha/${matchedCountry.cca3}?fields=${detailFields}`
      );

      if (Array.isArray(response.data)) {
        return response.data[0] || null;
      }

      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data?.message || error.message || 'Unable to load country details.');
    }
  }
);

const findCountryBySlug = (countries, slug) => {
  const code = getCountryCodeFromParam(slug);
  const cleanSlug = slug.replace(/-([a-z]{3})$/i, '');
  return countries.find((country) => {
    const nameSlug = slugifyCountryName(country.name?.common || '');
    if (code && country.cca3 === code) return true;
    return nameSlug === cleanSlug;
  }) || null;
};

const initialState = {
  countries: [],
  selectedCountry: null,
  status: 'idle',
  error: null,
};

const countriesSlice = createSlice({
  name: 'countries',
  initialState,
  reducers: {
    setSelectedCountry(state, action) {
      state.selectedCountry = action.payload;
      state.error = null;
    },
    selectCountryFromSlug(state, action) {
      state.selectedCountry = findCountryBySlug(state.countries, action.payload);
      state.error = state.selectedCountry ? null : 'Country not found.';
    },
    clearSelectedCountry(state) {
      state.selectedCountry = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCountries.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchCountries.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.countries = action.payload;
        state.error = null;
      })
      .addCase(fetchCountries.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message || 'Unable to load countries.';
      })
      .addCase(fetchCountryDetails.pending, (state) => {
        state.error = null;
      })
      .addCase(fetchCountryDetails.fulfilled, (state, action) => {
        state.selectedCountry = action.payload;
        state.error = null;
      })
      .addCase(fetchCountryDetails.rejected, (state, action) => {
        state.selectedCountry = null;
        state.error = action.payload || action.error.message || 'Unable to load country details.';
      });
  },
});

export const { setSelectedCountry, selectCountryFromSlug, clearSelectedCountry } = countriesSlice.actions;
export default countriesSlice.reducer;

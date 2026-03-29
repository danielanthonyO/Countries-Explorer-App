import { configureStore } from '@reduxjs/toolkit';
import countriesReducer from './features/countries/countriesSlice';
import savedCountriesReducer from './features/savedCountries/savedCountriesSlice';
import profileReducer from './features/profile/profileSlice';

export const makeStore = () =>
  configureStore({
    reducer: {
      countries: countriesReducer,
      savedCountries: savedCountriesReducer,
      profile: profileReducer,
    },
  });

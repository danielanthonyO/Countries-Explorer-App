import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/supabase';

const TABLE = 'saved_countries';

export const fetchSavedCountries = createAsyncThunk('savedCountries/fetchSavedCountries', async (_, { rejectWithValue }) => {
  if (!isSupabaseConfigured) return [];

  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;
  if (!user) return [];

  const { data, error } = await supabase
    .from(TABLE)
    .select('id, user_id, country_name, country_data, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) return rejectWithValue(error.message);
  return data || [];
});

export const saveCountry = createAsyncThunk('savedCountries/saveCountry', async (country, { rejectWithValue }) => {
  if (!isSupabaseConfigured) return null;

  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;
  if (!user) return rejectWithValue('Please sign in to save countries.');

  const payload = {
    user_id: user.id,
    country_name: country?.name?.common || country?.country_name || 'Unknown',
    country_data: country,
  };

  const { data, error } = await supabase
    .from(TABLE)
    .upsert(payload, { onConflict: 'user_id,country_name' })
    .select('id, user_id, country_name, country_data, created_at')
    .single();

  if (error) return rejectWithValue(error.message);
  return data;
});

export const removeSavedCountry = createAsyncThunk('savedCountries/removeSavedCountry', async (countryName, { rejectWithValue }) => {
  if (!isSupabaseConfigured) return countryName;

  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;
  if (!user) return rejectWithValue('Please sign in to remove saved countries.');

  const { error } = await supabase.from(TABLE).delete().eq('user_id', user.id).eq('country_name', countryName);
  if (error) return rejectWithValue(error.message);
  return countryName;
});

const initialState = {
  items: [],
  status: 'idle',
  error: null,
};

const slice = createSlice({
  name: 'savedCountries',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSavedCountries.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchSavedCountries.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchSavedCountries.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message;
      })
      .addCase(saveCountry.fulfilled, (state, action) => {
        if (!action.payload) return;
        state.items = [action.payload, ...state.items.filter((item) => item.country_name !== action.payload.country_name)];
      })
      .addCase(saveCountry.rejected, (state, action) => {
        state.error = action.payload || action.error.message;
      })
      .addCase(removeSavedCountry.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item.country_name !== action.payload);
      })
      .addCase(removeSavedCountry.rejected, (state, action) => {
        state.error = action.payload || action.error.message;
      });
  },
});

export default slice.reducer;

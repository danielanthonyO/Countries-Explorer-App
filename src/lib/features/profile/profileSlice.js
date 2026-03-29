import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/supabase';
import { fetchProfileRow, upsertProfileRow } from '@/lib/supabase/profileTable';

export const fetchProfile = createAsyncThunk('profile/fetchProfile', async (_, { rejectWithValue }) => {
  if (!isSupabaseConfigured) return null;
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;
  if (!user) return null;
  try {
    return await fetchProfileRow(user.id);
  } catch (error) {
    return rejectWithValue(error.message || 'Unable to load profile.');
  }
});

export const updateProfile = createAsyncThunk('profile/updateProfile', async (payload, { rejectWithValue }) => {
  if (!isSupabaseConfigured) return payload;
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;
  if (!user) return rejectWithValue('Please sign in to update your profile.');
  try {
    return await upsertProfileRow(user.id, payload);
  } catch (error) {
    return rejectWithValue(error.message || 'Unable to update profile.');
  }
});

const initialState = {
  profile: null,
  status: 'idle',
  error: null,
  updateStatus: 'idle',
};

const slice = createSlice({
  name: 'profile',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProfile.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.profile = action.payload;
      })
      .addCase(fetchProfile.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message;
      })
      .addCase(updateProfile.pending, (state) => {
        state.updateStatus = 'loading';
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.updateStatus = 'succeeded';
        state.profile = action.payload;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.updateStatus = 'failed';
        state.error = action.payload || action.error.message;
      });
  },
});

export default slice.reducer;

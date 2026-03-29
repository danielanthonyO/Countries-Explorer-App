import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
import { Alert, Avatar, Button, Card, CardContent, Chip, CircularProgress, Grid, Stack, TextField, Typography } from '@mui/material';
import { useAuth } from '@/context/AuthContext';
import AccountSectionNav from '@/components/AccountSectionNav';
import PageHeader from '@/components/PageHeader';
import ProtectedRoute from '@/components/ProtectedRoute';
import { fetchProfile, updateProfile } from '@/lib/features/profile/profileSlice';

export default function ProfilePage() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const { profile, status, error, updateStatus } = useSelector((state) => state.profile);
  const [form, setForm] = useState({ full_name: '', avatar_url: '' });
  const [savedMessage, setSavedMessage] = useState('');

  useEffect(() => {
    if (status === 'idle') dispatch(fetchProfile());
  }, [dispatch, status]);

  useEffect(() => {
    if (profile) {
      setForm({ full_name: profile.full_name || profile.display_name || '', avatar_url: profile.avatar_url || '' });
    }
  }, [profile]);

  useEffect(() => {
    if (updateStatus === 'succeeded') setSavedMessage('Profile updated successfully.');
  }, [updateStatus]);

  const avatarSrc = useMemo(() => form.avatar_url || user?.user_metadata?.avatar_url || undefined, [form.avatar_url, user]);
  const handleChange = (key) => (event) => {
    setSavedMessage('');
    setForm((previous) => ({ ...previous, [key]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSavedMessage('');
    await dispatch(updateProfile(form));
  };

  return (
    <ProtectedRoute>
      <Stack spacing={3.5}>
        <PageHeader eyebrow="Protected" title="Profile" description="Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled." />
        <AccountSectionNav />
        {error ? <Alert severity="error">{error}</Alert> : null}
        {savedMessage ? <Alert severity="success">{savedMessage}</Alert> : null}
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Card className="app-section-card" sx={{ height: '100%' }}>
              <CardContent sx={{ p: { xs: 3, md: 3.5 } }}>
                <Stack spacing={2.5} alignItems="flex-start">
                  <Avatar src={avatarSrc} alt={form.full_name || user?.email || 'User'} sx={{ width: 92, height: 92 }} />
                  <Stack spacing={0.75}>
                    <Typography variant="h5">{form.full_name || 'Your profile'}</Typography>
                    <Typography color="text.secondary">{user?.email}</Typography>
                  </Stack>
                  <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                    <Chip label={profile?.created_at ? 'Profile active' : 'Create profile details'} sx={{ borderRadius: 999 }} />
                  </Stack>
                  <Typography variant="body2" color="text.secondary">Lorem Ipsum has been the industry's, when an unknown printer took a galley of type and scrambled it to make a type specimen.</Typography>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, md: 8 }}>
            <Card className="app-section-card">
              <CardContent sx={{ p: { xs: 3, md: 4 } }}>
                {status === 'loading' && !profile ? (
                  <Stack alignItems="center" justifyContent="center" minHeight={220}><CircularProgress /></Stack>
                ) : (
                  <Stack component="form" spacing={3} onSubmit={handleSubmit}>
                    <TextField label="Full name" value={form.full_name} onChange={handleChange('full_name')} fullWidth />
                    <TextField label="Avatar URL" value={form.avatar_url} onChange={handleChange('avatar_url')} fullWidth helperText="Keep the Google avatar or paste a public image URL." />
                    <Stack direction="row" justifyContent="flex-end">
                      <Button type="submit" variant="contained" startIcon={<SaveRoundedIcon />} disabled={updateStatus === 'loading'} sx={{ borderRadius: 999 }}>
                        {updateStatus === 'loading' ? 'Saving...' : 'Save profile'}
                      </Button>
                    </Stack>
                  </Stack>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Stack>
    </ProtectedRoute>
  );
}

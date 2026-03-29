import { useMemo, useState } from 'react';
import { useLocation, Navigate } from 'react-router-dom';
import { Alert, Box, Button, Card, CardContent, Divider, Stack, TextField, Typography } from '@mui/material';
import GoogleIcon from '@mui/icons-material/Google';
import { getPostLoginUrl } from '@/lib/supabase/redirects';
import { isSupabaseConfigured, supabase } from '@/lib/supabase/supabase';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const { user } = useAuth();
  const location = useLocation();
  const [googleError, setGoogleError] = useState('');
  const [formError, setFormError] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [isSignup, setIsSignup] = useState(false);
  const [loading, setLoading] = useState(false);
  const params = new URLSearchParams(location.search);
  const nextPath = params.get('next') || '/dashboard';
  const redirectTo = useMemo(() => getPostLoginUrl(nextPath), [nextPath]);

  const handleGoogleLogin = async () => {
    setGoogleError('');
    setFormError('');
    setFormMessage('');
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
        queryParams: { access_type: 'offline', prompt: 'consent' },
      },
    });
    if (error) {
      setGoogleError(error.message || 'Unable to start Google login.');
    }
  };

  const handleEmailAuth = async (event) => {
    event.preventDefault();
    setLoading(true);
    setFormError('');
    setFormMessage('');

    try {
      if (isSignup) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: redirectTo,
            data: {
              full_name: fullName,
            },
          },
        });

        if (error) throw error;
        setFormMessage('Account created. Check your email if confirmation is required, then sign in.');
        setIsSignup(false);
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;
      }
    } catch (error) {
      setFormError(error.message || 'Unable to continue with email authentication.');
    } finally {
      setLoading(false);
    }
  };

  if (user) {
    return <Navigate to={nextPath} replace />;
  }

  return (
    <Box sx={{ display: 'grid', placeItems: 'center', minHeight: '60vh' }}>
      <Card sx={{ width: '100%', maxWidth: 520, borderRadius: 3 }}>
        <CardContent sx={{ p: { xs: 3, md: 4 } }}>
          <Stack spacing={2.5}>
            <Box>
              <Typography variant="h4" gutterBottom>{isSignup ? 'Create your account' : 'Welcome back'}</Typography>
              <Typography color="text.secondary">
                Sign in with Google or email. After login, the app will take you to your dashboard or back to the protected page you originally wanted.
              </Typography>
            </Box>

            {!isSupabaseConfigured ? (
              <Alert severity="warning">Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to enable authentication.</Alert>
            ) : (
              <>
                {googleError ? <Alert severity="error">{googleError}</Alert> : null}
                {formError ? <Alert severity="error">{formError}</Alert> : null}
                {formMessage ? <Alert severity="success">{formMessage}</Alert> : null}

                <Button variant="contained" size="large" startIcon={<GoogleIcon />} onClick={handleGoogleLogin} sx={{ borderRadius: 999, py: 1.2 }}>
                  Continue with Google
                </Button>

                <Divider>or use email</Divider>

                <Stack component="form" spacing={2} onSubmit={handleEmailAuth}>
                  {isSignup ? (
                    <TextField
                      label="Full name"
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      fullWidth
                    />
                  ) : null}
                  <TextField
                    type="email"
                    label="Email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    fullWidth
                    required
                  />
                  <TextField
                    type="password"
                    label="Password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    fullWidth
                    required
                  />
                  <Button type="submit" variant="outlined" size="large" disabled={loading} sx={{ borderRadius: 999, py: 1.2 }}>
                    {loading ? 'Please wait...' : isSignup ? 'Create account' : 'Sign in with email'}
                  </Button>
                </Stack>

                <Button variant="text" onClick={() => setIsSignup((value) => !value)} sx={{ alignSelf: 'center' }}>
                  {isSignup ? 'Already have an account? Sign in' : 'Need an account? Create one'}
                </Button>
              </>
            )}
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}

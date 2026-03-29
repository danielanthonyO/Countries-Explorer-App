import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import MenuIcon from '@mui/icons-material/Menu';
import PublicIcon from '@mui/icons-material/Public';
import { AppBar, Avatar, Box, Button, Container, Drawer, IconButton, Stack, Toolbar, Typography } from '@mui/material';
import ThemeToggle from './ThemeToggle';

const navContainerSx = {
  width: '100%',
  maxWidth: '1400px',
  mx: 'auto',
  px: { xs: 3, sm: 5, md: 6, lg: 7 },
};

export default function Navigation() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const primaryLinks = useMemo(
    () => [
      { label: 'Home', href: '/' },
      { label: 'Countries', href: '/countries' },
      ...(user ? [
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Saved', href: '/saved' },
        { label: 'Profile', href: '/profile' },
      ] : []),
    ],
    [user]
  );

  const go = (href) => {
    navigate(href);
    setMobileOpen(false);
  };

  const handleSignOut = async () => {
    await signOut();
    setMobileOpen(false);
    navigate('/');
  };

  const renderNavButton = (link) => {
    const isActive = pathname === link.href;
    return (
      <Button
        key={link.href}
        color="inherit"
        disableRipple
        disableFocusRipple
        onClick={() => go(link.href)}
        sx={{
          justifyContent: 'flex-start',
          borderRadius: 999,
          px: 1.75,
          py: 0.85,
          fontWeight: isActive ? 700 : 500,
          bgcolor: isActive ? 'action.hover' : 'transparent',
          color: 'text.primary',
          transition: 'background-color 0.2s ease',
          '&:hover': { bgcolor: 'action.hover' },
        }}
      >
        {link.label}
      </Button>
    );
  };

  return (
    <AppBar position="sticky" color="default" elevation={0} sx={{ bgcolor: 'background.paper', backgroundImage: 'none', borderBottom: '1px solid', borderColor: 'divider', boxShadow: (theme) => theme.palette.mode === 'dark' ? '0 10px 30px rgba(0,0,0,0.18)' : '0 8px 24px rgba(15, 23, 42, 0.04)' }}>
      <Container maxWidth={false} sx={navContainerSx}>
        <Toolbar disableGutters sx={{ minHeight: 80, gap: 2 }}>
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flexGrow: 1, cursor: 'pointer' }} onClick={() => go('/')}>
            <Box sx={{ width: 44, height: 44, borderRadius: 2.5, display: 'grid', placeItems: 'center', bgcolor: 'primary.main', color: 'primary.contrastText' }}>
              <PublicIcon />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ lineHeight: 1.1 }}>SONAK</Typography>
              <Typography variant="body2" color="text.secondary">Countries Explorer</Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={1} sx={{ display: { xs: 'none', md: 'flex' } }}>
            {primaryLinks.map(renderNavButton)}
          </Stack>

          <Stack direction="row" spacing={1} alignItems="center">
            <ThemeToggle />
            {user ? (
              <>
                <Avatar src={user.user_metadata?.avatar_url || undefined} alt={user.user_metadata?.name || user.email || 'User'} sx={{ width: 34, height: 34 }} />
                <Button onClick={handleSignOut} sx={{ color: 'text.primary' }}>Logout</Button>
              </>
            ) : (
              <Button variant="contained" onClick={() => go('/login')} sx={{ borderRadius: 999 }}>Login</Button>
            )}
            <IconButton sx={{ display: { xs: 'inline-flex', md: 'none' } }} onClick={() => setMobileOpen(true)}>
              <MenuIcon />
            </IconButton>
          </Stack>
        </Toolbar>
      </Container>

      <Drawer anchor="right" open={mobileOpen} onClose={() => setMobileOpen(false)} PaperProps={{ sx: { width: 300, bgcolor: 'background.paper' } }}>
        <Box sx={{ p: 3 }}>
          <Stack spacing={1.25}>
            {primaryLinks.map(renderNavButton)}
            {user ? <Button onClick={handleSignOut} sx={{ color: 'text.primary' }}>Logout</Button> : <Button variant="contained" onClick={() => go('/login')}>Login</Button>}
          </Stack>
        </Box>
      </Drawer>
    </AppBar>
  );
}

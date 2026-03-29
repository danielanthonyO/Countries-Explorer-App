import { Stack, Button, Typography } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';

const accountLinks = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Saved', href: '/saved' },
  { label: 'Profile', href: '/profile' },
];

export default function AccountSectionNav() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <Stack spacing={1.5} sx={{ p: { xs: 1.5, md: 2 }, border: '1px solid', borderColor: 'divider', borderRadius: 4, bgcolor: 'background.paper', boxShadow: '0 12px 32px rgba(31, 41, 51, 0.06)' }}>
      <Typography variant="overline" color="text.secondary">Account navigation</Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} useFlexGap>
        {accountLinks.map((link) => {
          const active = pathname === link.href;
          return (
            <Button key={link.href} variant={active ? 'contained' : 'text'} color={active ? 'primary' : 'inherit'} onClick={() => navigate(link.href)} sx={{ justifyContent: 'flex-start', borderRadius: 999, px: 2, py: 1.15, fontWeight: 600, ...(active ? { boxShadow: 'none' } : { color: 'text.secondary' }) }}>
              {link.label}
            </Button>
          );
        })}
      </Stack>
    </Stack>
  );
}

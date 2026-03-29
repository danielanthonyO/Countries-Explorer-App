import { Stack, Typography } from '@mui/material';

export default function PageHeader({ eyebrow, title, description }) {
  return (
    <Stack spacing={1.1} sx={{ mb: { xs: 2.5, md: 3.25 } }}>
      {eyebrow ? <Typography variant="overline" color="primary.main">{eyebrow}</Typography> : null}
      <Typography variant="h3" component="h1" sx={{ fontSize: { xs: '2rem', md: '2.5rem' }, letterSpacing: '-0.02em' }}>
        {title}
      </Typography>
      {description ? (
        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 760, lineHeight: 1.55 }}>
          {description}
        </Typography>
      ) : null}
    </Stack>
  );
}

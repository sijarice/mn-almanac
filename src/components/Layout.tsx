import { Link as RouterLink, Outlet } from 'react-router';
import { AppBar, Badge, Box, Button, Container, Toolbar, Typography } from '@mui/material';
import BookmarksIcon from '@mui/icons-material/Bookmarks';
import { useBookmarks } from '../hooks/useBookmarks';

const Layout = () => {
  const { bookmarks } = useBookmarks();

  return (
    <Box sx={{ minHeight: '100vh' }}>
      <AppBar position="sticky">
        <Toolbar>
          <Typography
            variant="h6"
            component={RouterLink}
            to="/"
            sx={{ flexGrow: 1, color: 'inherit', textDecoration: 'none', fontWeight: 700 }}
          >
            Almanac
          </Typography>
          <Button
            color="inherit"
            component={RouterLink}
            to="/bookmarks"
            aria-label={`Bookmarks, ${bookmarks.length} saved`}
            startIcon={
              // Badge hides itself at 0, so an empty list shows just the icon.
              <Badge badgeContent={bookmarks.length} color="secondary" max={99}>
                <BookmarksIcon />
              </Badge>
            }
          >
            Bookmarks
          </Button>
        </Toolbar>
      </AppBar>

      <Container component="main" maxWidth="md" sx={{ py: { xs: 2, sm: 3 } }}>
        <Outlet />
      </Container>
    </Box>
  );
};

export default Layout;

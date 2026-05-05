import React from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppBar, Box, Container, Tab, Tabs, Toolbar, Typography, useMediaQuery } from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import StarIcon from '@mui/icons-material/Star';
import NotificationsPage from './NotificationsPage';
import PriorityPage from './PriorityPage';

const routes = [
  { label: 'All Notifications', path: '/all', icon: <NotificationsIcon /> },
  { label: 'Priority Inbox', path: '/priority', icon: <StarIcon /> },
];

function NavigationTabs() {
  const location = useLocation();
  const currentIndex = routes.findIndex((route) => location.pathname.startsWith(route.path));
  const value = currentIndex === -1 ? '/all' : routes[currentIndex].path;
  const isDesktop = useMediaQuery((theme) => theme.breakpoints.up('sm'));

  return (
    <Tabs
      value={value}
      indicatorColor="secondary"
      textColor="inherit"
      variant={isDesktop ? 'standard' : 'fullWidth'}
      sx={{ ml: 2 }}
    >
      {routes.map((route) => (
        <Tab
          key={route.path}
          label={route.label}
          value={route.path}
          icon={route.icon}
          iconPosition="start"
          component={Link}
          to={route.path}
        />
      ))}
    </Tabs>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppBar position="sticky" elevation={2}>
        <Toolbar sx={{ flexWrap: 'wrap' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <StarIcon />
            <Typography variant="h6" component="div">
              Notification Hub
            </Typography>
          </Box>
          <Box sx={{ flex: 1 }} />
          <NavigationTabs />
        </Toolbar>
      </AppBar>
      <Box component="main" sx={{ backgroundColor: 'background.default', minHeight: '100vh' }}>
        <Routes>
          <Route path="/" element={<Navigate to="/all" replace />} />
          <Route path="/all" element={<NotificationsPage />} />
          <Route path="/priority" element={<PriorityPage />} />
          <Route path="*" element={<Navigate to="/all" replace />} />
        </Routes>
      </Box>
      <Container component="footer" maxWidth="lg" sx={{ py: 3, color: 'text.secondary' }}>
        <Typography variant="body2" align="center">
          Responsive notification frontend built with React and Material UI.
        </Typography>
      </Container>
    </BrowserRouter>
  );
}

export default App;

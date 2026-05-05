import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  Container,
  FormControl,
  InputLabel,
  MenuItem,
  Pagination,
  Paper,
  Select,
  Stack,
  Typography,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import VisibilityIcon from '@mui/icons-material/Visibility';
import {
  fetchNotificationsWithFallback,
  getViewedNotificationIds,
  saveViewedNotificationIds,
} from './NotificationService';

const filters = ['all', 'placement', 'result', 'event'];
const limits = [10, 20, 50];

function relativeTime(timestamp) {
  const diff = Date.now() - timestamp;
  if (diff < 60_000) return 'just now';
  if (diff < 3_600_000) return `${Math.round(diff / 60_000)} min ago`;
  return `${Math.round(diff / 3_600_000)} hr ago`;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [typeFilter, setTypeFilter] = useState('all');
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [viewedIds, setViewedIds] = useState(() => getViewedNotificationIds());
  const [isFallback, setIsFallback] = useState(false);

  useEffect(() => {
    setViewedIds(getViewedNotificationIds());
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    fetchNotificationsWithFallback({ limit, page, notification_type: typeFilter })
      .then((response) => {
        setNotifications(response.items);
        setTotal(response.total);
        setIsFallback(Boolean(response.fallback));
      })
      .catch((err) => {
        setError(err.message || 'Unable to load notifications');
      })
      .finally(() => setLoading(false));
  }, [limit, page, typeFilter]);

  const typeLabels = useMemo(
    () => ({
      all: 'All',
      placement: 'Placement',
      result: 'Result',
      event: 'Event',
    }),
    [],
  );

  const markViewed = (id) => {
    const nextIds = new Set(viewedIds).add(id);
    setViewedIds(nextIds);
    saveViewedNotificationIds(nextIds);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Box display="flex" flexDirection={{ xs: 'column', sm: 'row' }} alignItems="center" justifyContent="space-between" gap={2}>
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              All Notifications
            </Typography>
            <Typography color="text.secondary">
              Browse every notification with type filters and pagination. New items are highlighted for easy discovery.
            </Typography>
          </Box>
          <Button startIcon={<RefreshIcon />} variant="contained" onClick={() => setPage(1)}>
            Refresh
          </Button>
        </Box>

        {error && <Alert severity="error">{error}</Alert>}
        {isFallback && <Alert severity="info">Using sample notifications because the API is not accessible from this network.</Alert>}

        <Paper sx={{ p: 2, display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
          {filters.map((filter) => (
            <Chip
              key={filter}
              label={typeLabels[filter]}
              color={typeFilter === filter ? 'primary' : 'default'}
              onClick={() => {
                setTypeFilter(filter);
                setPage(1);
              }}
            />
          ))}
          <FormControl sx={{ minWidth: 120, ml: 'auto' }} size="small">
            <InputLabel id="limit-label">Limit</InputLabel>
            <Select
              labelId="limit-label"
              label="Limit"
              value={limit}
              onChange={(event) => {
                setLimit(event.target.value);
                setPage(1);
              }}
            >
              {limits.map((value) => (
                <MenuItem key={value} value={value}>
                  {value}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Paper>

        {loading ? (
          <Paper sx={{ p: 6, textAlign: 'center' }}>
            <Typography>Loading notifications...</Typography>
          </Paper>
        ) : notifications.length === 0 ? (
          <Paper sx={{ p: 6, textAlign: 'center' }}>
            <Typography>No notifications available for this selection.</Typography>
          </Paper>
        ) : (
          <Stack spacing={2}>
            {notifications.map((item) => {
              const isNew = !viewedIds.has(item.id);
              return (
                <Card key={item.id} variant="outlined" sx={{ borderRadius: 3 }}>
                  <CardContent>
                    <Box display="flex" flexDirection={{ xs: 'column', sm: 'row' }} alignItems="flex-start" justifyContent="space-between" gap={2}>
                      <Box>
                        <Typography variant="h6">{item.title}</Typography>
                        <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                          {item.body}
                        </Typography>
                      </Box>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Chip label={typeLabels[item.notificationType]} color="secondary" size="small" />
                        <Chip label={isNew ? 'New' : 'Viewed'} icon={<VisibilityIcon />} size="small" />
                      </Stack>
                    </Box>
                  </CardContent>
                  <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      {relativeTime(item.createdAt)}
                    </Typography>
                    <Button size="small" onClick={() => markViewed(item.id)}>
                      Mark viewed
                    </Button>
                  </CardActions>
                </Card>
              );
            })}
          </Stack>
        )}

        <Box display="flex" justifyContent="center" mt={2}>
          <Pagination
            count={Math.max(1, Math.ceil(total / limit))}
            page={page}
            onChange={(_, nextPage) => setPage(nextPage)}
            color="primary"
            shape="rounded"
          />
        </Box>
      </Stack>
    </Container>
  );
}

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
  Paper,
  Select,
  Stack,
  Typography,
} from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import {
  fetchPriorityNotificationsWithFallback,
  getViewedNotificationIds,
  saveViewedNotificationIds,
} from './NotificationService';

const filters = ['all', 'placement', 'result', 'event'];
const topOptions = [5, 10, 15, 20];

function relativeTime(timestamp) {
  const diff = Date.now() - timestamp;
  if (diff < 60_000) return 'just now';
  if (diff < 3_600_000) return `${Math.round(diff / 60_000)} min ago`;
  return `${Math.round(diff / 3_600_000)} hr ago`;
}

export default function PriorityPage() {
  const [notifications, setNotifications] = useState([]);
  const [topN, setTopN] = useState(10);
  const [typeFilter, setTypeFilter] = useState('all');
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

    fetchPriorityNotificationsWithFallback({ topN, notification_type: typeFilter })
      .then((response) => {
        setNotifications(response.items);
        setIsFallback(Boolean(response.fallback));
      })
      .catch((err) => {
        setError(err.message || 'Unable to load priority notifications');
      })
      .finally(() => setLoading(false));
  }, [topN, typeFilter]);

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
              Priority Notifications
            </Typography>
            <Typography color="text.secondary">
              The highest-priority notifications appear first using weight and recency. Filter by type or limit the list to what matters most.
            </Typography>
          </Box>
          <Button startIcon={<StarIcon />} variant="contained" onClick={() => setTopN(10)}>
            Reset to top 10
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
              onClick={() => setTypeFilter(filter)}
            />
          ))}

          <FormControl sx={{ minWidth: 140, ml: 'auto' }} size="small">
            <InputLabel id="topn-label">Top N</InputLabel>
            <Select
              labelId="topn-label"
              label="Top N"
              value={topN}
              onChange={(event) => setTopN(event.target.value)}
            >
              {topOptions.map((value) => (
                <MenuItem key={value} value={value}>
                  {value}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Paper>

        {loading ? (
          <Paper sx={{ p: 6, textAlign: 'center' }}>
            <Typography>Loading priority notifications...</Typography>
          </Paper>
        ) : notifications.length === 0 ? (
          <Paper sx={{ p: 6, textAlign: 'center' }}>
            <Typography>No priority notifications found for this filter.</Typography>
          </Paper>
        ) : (
          <Stack spacing={2}>
            {notifications.map((item, index) => {
              const isNew = !viewedIds.has(item.id);
              return (
                <Card key={item.id} variant="outlined" sx={{ borderRadius: 3 }}>
                  <CardContent>
                    <Box display="flex" flexDirection={{ xs: 'column', sm: 'row' }} alignItems="flex-start" justifyContent="space-between" gap={2}>
                      <Box>
                        <Typography variant="h6" component="span">
                          {index + 1}. {item.title}
                        </Typography>
                        <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                          {item.body}
                        </Typography>
                      </Box>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Chip label={typeLabels[item.notificationType]} color="secondary" size="small" />
                        <Chip label={isNew ? 'New' : 'Viewed'} color={isNew ? 'primary' : 'default'} size="small" />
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
      </Stack>
    </Container>
  );
}

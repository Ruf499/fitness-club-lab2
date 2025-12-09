import React, { useState, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Button,
  Box,
  Chip,
  CircularProgress,
  Alert,
  Typography,
} from '@mui/material';
import { Edit, Delete, Refresh, CardMembership, TrendingUp } from '@mui/icons-material';
import { Membership } from '../types';
import { membershipApi } from '../services/api';

interface MembershipListProps {
  onEdit: (membership: Membership) => void;
  onDelete: (id: number) => void;
}

const MembershipList: React.FC<MembershipListProps> = ({ onEdit, onDelete }) => {
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadMemberships();
  }, []);

  const loadMemberships = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await membershipApi.getAll();
      setMemberships(response.data);
    } catch (err: any) {
      setError(err.message || 'Ошибка загрузки абонементов');
    } finally {
      setLoading(false);
    }
  };

  const calculateDailyPrice = (price: number, days: number) => {
    return (price / days).toFixed(2);
  };

  if (loading && memberships.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight={200}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        {error}
        <Button size="small" onClick={loadMemberships} sx={{ ml: 2 }}>
          Повторить
        </Button>
      </Alert>
    );
  }

  if (memberships.length === 0) {
    return (
      <Box textAlign="center" py={4}>
        <CardMembership sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
        <Alert severity="info">
          Абонементов пока нет. Создайте первый абонемент!
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h6" color="text.secondary">
          Всего абонементов: {memberships.length}
        </Typography>
        <Button
          variant="outlined"
          startIcon={<Refresh />}
          onClick={loadMemberships}
          size="small"
          disabled={loading}
        >
          {loading ? 'Обновление...' : 'Обновить'}
        </Button>
      </Box>

      <TableContainer component={Paper} sx={{ maxHeight: 600 }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Название</TableCell>
              <TableCell>Цена</TableCell>
              <TableCell>Длительность</TableCell>
              <TableCell>Цена за день</TableCell>
              <TableCell>Описание</TableCell>
              <TableCell align="center">Действия</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {memberships.map((membership) => (
              <TableRow 
                key={membership.id}
                hover
                sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
              >
                <TableCell component="th" scope="row">
                  <Chip label={`#${membership.id}`} size="small" />
                </TableCell>
                <TableCell>
                  <Box display="flex" alignItems="center" gap={1}>
                    <CardMembership fontSize="small" color="primary" />
                    <Typography fontWeight="medium">
                      {membership.name}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip
                    label={`${membership.price.toLocaleString('ru-RU')} руб.`}
                    color="success"
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Chip
                      label={`${membership.duration_days} дн.`}
                      size="small"
                      color="primary"
                      variant="outlined"
                    />
                  </Box>
                </TableCell>
                <TableCell>
                  <Box display="flex" alignItems="center" gap={1}>
                    <TrendingUp fontSize="small" color="action" />
                    <Typography variant="body2">
                      {calculateDailyPrice(membership.price, membership.duration_days)} руб./день
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" color="text.secondary" noWrap sx={{ maxWidth: 200 }}>
                    {membership.description || '—'}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <IconButton
                    color="primary"
                    onClick={() => onEdit(membership)}
                    size="small"
                    title="Редактировать"
                    sx={{ mr: 1 }}
                  >
                    <Edit />
                  </IconButton>
                  <IconButton
                    color="error"
                    onClick={() => onDelete(membership.id)}
                    size="small"
                    title="Удалить"
                  >
                    <Delete />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Box mt={3}>
        <Alert severity="info" icon={false}>
          <Typography variant="body2">
            <strong>Рекомендация:</strong> Самый выгодный абонемент — {
              memberships.reduce((best, current) => {
                const bestDaily = best.price / best.duration_days;
                const currentDaily = current.price / current.duration_days;
                return currentDaily < bestDaily ? current : best;
              }, memberships[0])?.name
            }
          </Typography>
        </Alert>
      </Box>
    </Box>
  );
};

export default MembershipList;
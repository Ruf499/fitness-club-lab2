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
} from '@mui/material';
import { Edit, Delete, Refresh, Person } from '@mui/icons-material';
import { Client } from '../types';
import { clientApi } from '../services/api';

interface ClientListProps {
  onEdit: (client: Client) => void;
  onDelete: (id: number) => void;
  searchQuery?: string;
}

const ClientList: React.FC<ClientListProps> = ({ onEdit, onDelete, searchQuery = '' }) => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadClients();
  }, [searchQuery]);

  const loadClients = async () => {
    setLoading(true);
    setError(null);
    try {
      let response;
      if (searchQuery.trim()) {
        response = await clientApi.search(searchQuery);
      } else {
        response = await clientApi.getAll();
      }
      setClients(response.data);
    } catch (err: any) {
      setError(err.message || 'Ошибка загрузки клиентов');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  if (loading && clients.length === 0) {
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
        <Button size="small" onClick={loadClients} sx={{ ml: 2 }}>
          Повторить
        </Button>
      </Alert>
    );
  }

  if (clients.length === 0) {
    return (
      <Box textAlign="center" py={4}>
        <Person sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
        <Alert severity="info">
          {searchQuery ? 'Клиенты не найдены' : 'Клиентов пока нет'}
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="flex-end" mb={2}>
        <Button
          variant="outlined"
          startIcon={<Refresh />}
          onClick={loadClients}
          size="small"
          disabled={loading}
        >
          {loading ? 'Обновление...' : 'Обновить'}
        </Button>
      </Box>

      <TableContainer component={Paper} sx={{ maxHeight: 600 }}>
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Имя</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Телефон</TableCell>
              <TableCell>Дата регистрации</TableCell>
              <TableCell>Абонемент</TableCell>
              <TableCell align="center">Действия</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {clients.map((client) => (
              <TableRow 
                key={client.id}
                hover
                sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
              >
                <TableCell component="th" scope="row">
                  #{client.id}
                </TableCell>
                <TableCell>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Person fontSize="small" color="action" />
                    {client.name}
                  </Box>
                </TableCell>
                <TableCell>{client.email}</TableCell>
                <TableCell>{client.phone}</TableCell>
                <TableCell>{formatDate(client.join_date)}</TableCell>
                <TableCell>
                  {client.membership_id ? (
                    <Chip
                      label={`#${client.membership_id}`}
                      size="small"
                      color="primary"
                      variant="outlined"
                    />
                  ) : (
                    <Chip
                      label="Нет"
                      size="small"
                      color="default"
                      variant="outlined"
                    />
                  )}
                </TableCell>
                <TableCell align="center">
                  <IconButton
                    color="primary"
                    onClick={() => onEdit(client)}
                    size="small"
                    title="Редактировать"
                    sx={{ mr: 1 }}
                  >
                    <Edit fontSize="small" />
                  </IconButton>
                  <IconButton
                    color="error"
                    onClick={() => onDelete(client.id)}
                    size="small"
                    title="Удалить"
                  >
                    <Delete fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Box mt={2} textAlign="center">
        <Chip
          label={`Всего клиентов: ${clients.length}`}
          color="primary"
          variant="outlined"
        />
      </Box>
    </Box>
  );
};

export default ClientList;
import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Snackbar,
  Alert,
  Paper,
  Grid,
  Chip,
  Tabs,
  Tab,
} from '@mui/material';
import { Add, Close, FilterList, ImportExport, Download } from '@mui/icons-material';
import ClientList from '../components/ClientList';
import ClientForm from '../components/ClientForm';
import SearchBar from '../components/SearchBar';
import { Client } from '../types';
import { clientApi } from '../services/api';

const ClientsPage: React.FC = () => {
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error',
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState(0);
  const [filterActive, setFilterActive] = useState(false);

  const handleCreateClick = () => {
    setEditingClient(null);
    setDialogOpen(true);
  };

  const handleEditClick = (client: Client) => {
    setEditingClient(client);
    setDialogOpen(true);
  };

  const handleDeleteClick = async (id: number) => {
    if (window.confirm('Вы уверены, что хотите удалить этого клиента?')) {
      setLoading(true);
      try {
        await clientApi.delete(id);
        showSnackbar('Клиент успешно удален', 'success');
      } catch (error: any) {
        console.error('Ошибка удаления клиента:', error);
        showSnackbar(error.message || 'Ошибка при удалении клиента', 'error');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleSubmit = async (data: Omit<Client, 'id'>) => {
    setLoading(true);
    try {
      if (editingClient) {
        await clientApi.update(editingClient.id, data);
        showSnackbar('Клиент успешно обновлен', 'success');
      } else {
        await clientApi.create(data);
        showSnackbar('Клиент успешно создан', 'success');
      }
      setDialogOpen(false);
      setEditingClient(null);
    } catch (error: any) {
      console.error('Ошибка сохранения клиента:', error);
      showSnackbar(error.message || 'Ошибка при сохранении клиента', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleExport = () => {
    // В реальном приложении здесь будет экспорт в CSV/Excel
    showSnackbar('Экспорт начат', 'info');
  };

  const showSnackbar = (message: string, severity: 'success' | 'error' | 'info' | 'warning') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const tabs = [
    { label: 'Все клиенты', count: 0 },
    { label: 'С абонементом', count: 0 },
    { label: 'Без абонемента', count: 0 },
    { label: 'Новые', count: 0 },
  ];

  return (
    <Box>
      {/* Заголовок страницы */}
      <Paper elevation={0} sx={{ p: 3, mb: 3, backgroundColor: 'background.default' }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <Typography variant="h4" gutterBottom>
              Управление клиентами
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Создавайте, редактируйте и управляйте клиентами фитнес-клуба
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box display="flex" gap={2} justifyContent="flex-end">
              <Button
                variant="outlined"
                startIcon={<FilterList />}
                onClick={() => setFilterActive(!filterActive)}
                color={filterActive ? 'primary' : 'inherit'}
              >
                Фильтры
              </Button>
              <Button
                variant="outlined"
                startIcon={<ImportExport />}
                onClick={handleExport}
              >
                Экспорт
              </Button>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={handleCreateClick}
              >
                Добавить клиента
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Поиск и фильтры */}
      <Paper elevation={0} sx={{ p: 2, mb: 3 }}>
        <SearchBar
          onSearch={handleSearch}
          placeholder="Поиск по имени, email, телефону..."
          showSuggestions
        />
        
        {filterActive && (
          <Box mt={2} display="flex" gap={1} flexWrap="wrap">
            <Chip label="С абонементом" color="primary" variant="outlined" />
            <Chip label="Новые (30 дней)" color="secondary" variant="outlined" />
            <Chip label="Без посещений" color="default" variant="outlined" />
            <Chip label="Премиум" color="warning" variant="outlined" />
            <Button size="small" startIcon={<Close />} onClick={() => setFilterActive(false)}>
              Очистить
            </Button>
          </Box>
        )}
      </Paper>

      {/* Табы */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange}>
          {tabs.map((tab, index) => (
            <Tab 
              key={index} 
              label={
                <Box display="flex" alignItems="center" gap={1}>
                  {tab.label}
                  {tab.count > 0 && (
                    <Chip label={tab.count} size="small" />
                  )}
                </Box>
              }
            />
          ))}
        </Tabs>
      </Box>

      {/* Основное содержимое */}
      <Paper elevation={0} sx={{ p: { xs: 2, md: 3 } }}>
        <ClientList
          onEdit={handleEditClick}
          onDelete={handleDeleteClick}
          searchQuery={searchQuery}
        />
      </Paper>

      {/* Быстрые действия */}
      <Box mt={3} display="flex" gap={2} justifyContent="center">
        <Button variant="outlined" startIcon={<Download />}>
          Инструкция по работе
        </Button>
        <Button variant="outlined">
          Настройка уведомлений
        </Button>
        <Button variant="outlined">
          История изменений
        </Button>
      </Box>

      {/* Диалог формы клиента */}
      <Dialog
        open={isDialogOpen}
        onClose={() => {
          if (!loading) {
            setDialogOpen(false);
            setEditingClient(null);
          }
        }}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 2 }
        }}
      >
        <DialogTitle sx={{ m: 0, p: 3, pb: 1 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h6">
              {editingClient ? 'Редактирование клиента' : 'Новый клиент'}
            </Typography>
            <IconButton
              onClick={() => {
                if (!loading) {
                  setDialogOpen(false);
                  setEditingClient(null);
                }
              }}
              disabled={loading}
              size="small"
            >
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ p: 3, pt: 2 }}>
          <ClientForm
            initialData={editingClient}
            onSubmit={handleSubmit}
            onCancel={() => {
              setDialogOpen(false);
              setEditingClient(null);
            }}
            loading={loading}
          />
        </DialogContent>
      </Dialog>

      {/* Уведомления */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
          elevation={6}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ClientsPage;
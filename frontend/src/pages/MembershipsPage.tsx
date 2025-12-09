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
  Card,
  CardContent,
  CardActions,
  Chip,
  LinearProgress,
  Switch,
  FormControlLabel,
} from '@mui/material';
import { Add, Close, Star, TrendingUp, CompareArrows } from '@mui/icons-material';
import MembershipList from '../components/MembershipList';
import MembershipForm from '../components/MembershipForm';
import { Membership } from '../types';
import { membershipApi } from '../services/api';

const MembershipsPage: React.FC = () => {
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [editingMembership, setEditingMembership] = useState<Membership | null>(null);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error' | 'info',
  });
  const [showComparison, setShowComparison] = useState(false);

  const popularMemberships = [
    {
      id: 1,
      name: 'Месячный стандарт',
      price: 3000,
      duration: 30,
      description: 'Идеально для начинающих',
      popular: true,
      features: ['Все зоны клуба', 'Групповые занятия', 'Фитнес-тестирование'],
    },
    {
      id: 2,
      name: 'Квартальный PRO',
      price: 8000,
      duration: 90,
      description: 'Самый популярный выбор',
      popular: true,
      features: ['Все зоны клуба', 'Персональная тренировка', 'SPA-зона'],
    },
    {
      id: 3,
      name: 'Годовой VIP',
      price: 25000,
      duration: 365,
      description: 'Максимальная выгода',
      popular: false,
      features: ['Все премиум услуги', 'Бесплатная парковка', 'Личный шкафчик'],
    },
  ];

  const handleCreateClick = () => {
    setEditingMembership(null);
    setDialogOpen(true);
  };

  const handleEditClick = (membership: Membership) => {
    setEditingMembership(membership);
    setDialogOpen(true);
  };

  const handleDeleteClick = async (id: number) => {
    if (window.confirm('Вы уверены, что хотите удалить этот абонемент?')) {
      setLoading(true);
      try {
        await membershipApi.delete(id);
        showSnackbar('Абонемент успешно удален', 'success');
      } catch (error: any) {
        console.error('Ошибка удаления абонемента:', error);
        showSnackbar(error.message || 'Ошибка при удалении абонемента', 'error');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleSubmit = async (data: Omit<Membership, 'id'>) => {
    setLoading(true);
    try {
      if (editingMembership) {
        await membershipApi.update(editingMembership.id, data);
        showSnackbar('Абонемент успешно обновлен', 'success');
      } else {
        await membershipApi.create(data);
        showSnackbar('Абонемент успешно создан', 'success');
      }
      setDialogOpen(false);
      setEditingMembership(null);
    } catch (error: any) {
      console.error('Ошибка сохранения абонемента:', error);
      showSnackbar(error.message || 'Ошибка при сохранении абонемента', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showSnackbar = (message: string, severity: 'success' | 'error' | 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const calculateDailyPrice = (price: number, days: number) => {
    return (price / days).toFixed(2);
  };

  const getBestValue = () => {
    return popularMemberships.reduce((best, current) => {
      const bestDaily = best.price / best.duration;
      const currentDaily = current.price / current.duration;
      return currentDaily < bestDaily ? current : best;
    }, popularMemberships[0]);
  };

  return (
    <Box>
      {/* Заголовок */}
      <Paper elevation={0} sx={{ p: 3, mb: 3, backgroundColor: 'background.default' }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <Typography variant="h4" gutterBottom>
              Управление абонементами
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Создавайте и настраивайте тарифные планы для клиентов
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box display="flex" gap={2} justifyContent="flex-end">
              <FormControlLabel
                control={
                  <Switch
                    checked={showComparison}
                    onChange={(e) => setShowComparison(e.target.checked)}
                    color="primary"
                  />
                }
                label="Сравнение"
              />
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={handleCreateClick}
              >
                Новый абонемент
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Популярные абонементы */}
      {showComparison && (
        <Box mb={4}>
          <Typography variant="h6" gutterBottom>
            <CompareArrows sx={{ mr: 1, verticalAlign: 'middle' }} />
            Сравнение тарифов
          </Typography>
          <Grid container spacing={3}>
            {popularMemberships.map((membership) => (
              <Grid item xs={12} md={4} key={membership.id}>
                <Card sx={{ 
                  height: '100%',
                  position: 'relative',
                  border: membership.popular ? '2px solid' : '1px solid',
                  borderColor: membership.popular ? 'primary.main' : 'divider',
                }}>
                  {membership.popular && (
                    <Chip
                      label="Популярный"
                      color="primary"
                      size="small"
                      sx={{ position: 'absolute', top: 10, right: 10 }}
                    />
                  )}
                  <CardContent>
                    <Box display="flex" alignItems="center" mb={2}>
                      <Typography variant="h6" component="div">
                        {membership.name}
                      </Typography>
                      {membership.id === getBestValue().id && (
                        <Star color="warning" sx={{ ml: 1 }} />
                      )}
                    </Box>
                    
                    <Typography variant="h4" color="primary" gutterBottom>
                      {membership.price.toLocaleString('ru-RU')} ₽
                    </Typography>
                    
                    <Typography color="text.secondary" gutterBottom>
                      на {membership.duration} дней
                    </Typography>
                    
                    <Typography variant="body2" sx={{ mb: 2 }}>
                      {membership.description}
                    </Typography>

                    <Box mb={2}>
                      <Typography variant="subtitle2" gutterBottom>
                        Включено:
                      </Typography>
                      {membership.features.map((feature, index) => (
                        <Box key={index} display="flex" alignItems="center" mb={0.5}>
                          <TrendingUp fontSize="small" color="success" sx={{ mr: 1 }} />
                          <Typography variant="body2">{feature}</Typography>
                        </Box>
                      ))}
                    </Box>

                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Цена за день: {calculateDailyPrice(membership.price, membership.duration)} ₽
                      </Typography>
                    </Box>
                  </CardContent>
                  <CardActions>
                    <Button fullWidth variant="contained" size="small">
                      Выбрать
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
          
          <Alert severity="info" sx={{ mt: 2 }}>
            <strong>Рекомендация:</strong> "{getBestValue().name}" — лучшая цена за день (
            {calculateDailyPrice(getBestValue().price, getBestValue().duration)} ₽)
          </Alert>
        </Box>
      )}

      {/* Основное содержимое */}
      <Paper elevation={0} sx={{ p: { xs: 2, md: 3 } }}>
        {loading && <LinearProgress sx={{ mb: 2 }} />}
        <MembershipList
          onEdit={handleEditClick}
          onDelete={handleDeleteClick}
        />
      </Paper>

      {/* Статистика эффективности */}
      <Paper elevation={0} sx={{ p: 3, mt: 3 }}>
        <Typography variant="h6" gutterBottom>
          Эффективность абонементов
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <Card variant="outlined">
              <CardContent>
                <Typography color="text.secondary">Самый популярный</Typography>
                <Typography variant="h6">Месячный стандарт</Typography>
                <Typography variant="caption">45% клиентов</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card variant="outlined">
              <CardContent>
                <Typography color="text.secondary">Наибольшая выручка</Typography>
                <Typography variant="h6">Годовой VIP
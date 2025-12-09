import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Grid,
  Typography,
  Box,
  CircularProgress,
  Button,
  Alert,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  LinearProgress,
} from '@mui/material';
import {
  People,
  CardMembership,
  AttachMoney,
  TrendingUp,
  Refresh,
  Timeline,
  Assessment,
  PieChart,
} from '@mui/icons-material';
import { Statistics as StatsType } from '../types';
import { statsApi } from '../services/api';

const Statistics: React.FC = () => {
  const [stats, setStats] = useState<StatsType | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await statsApi.get();
      setStats(response.data);
    } catch (err: any) {
      setError(err.message || 'Ошибка загрузки статистики');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0,
    });
  };

  const statCards = [
    {
      title: 'Всего клиентов',
      value: stats?.total_clients || 0,
      icon: <People fontSize="large" />,
      color: '#1976d2',
      description: 'Зарегистрированные клиенты',
      trend: '+12%',
      trendColor: 'success',
    },
    {
      title: 'Активные абонементы',
      value: stats?.active_memberships || 0,
      icon: <CardMembership fontSize="large" />,
      color: '#2e7d32',
      description: 'Действующие абонементы',
      trend: '+5%',
      trendColor: 'success',
    },
    {
      title: 'Общая выручка',
      value: formatCurrency(stats?.total_revenue || 0),
      icon: <AttachMoney fontSize="large" />,
      color: '#ed6c02',
      description: 'Сумма всех абонементов',
      trend: '+18%',
      trendColor: 'success',
    },
    {
      title: 'Новых за месяц',
      value: stats?.monthly_clients || 0,
      icon: <TrendingUp fontSize="large" />,
      color: '#9c27b0',
      description: 'Новые клиенты за 30 дней',
      trend: '+25%',
      trendColor: 'success',
    },
  ];

  const calculateActivePercentage = () => {
    if (!stats) return 0;
    return stats.total_clients > 0 
      ? (stats.active_memberships / stats.total_clients) * 100 
      : 0;
  };

  const getMembershipDistribution = () => {
    if (!stats?.membership_stats) return [];
    return Object.entries(stats.membership_stats)
      .map(([name, data]) => ({
        name,
        ...data,
        percentage: stats.total_revenue > 0 ? (data.revenue / stats.total_revenue) * 100 : 0,
      }))
      .sort((a, b) => b.revenue - a.revenue);
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" gutterBottom>
          Статистика фитнес-клуба
        </Typography>
        <Box display="flex" gap={1}>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={loadStats}
            disabled={loading}
          >
            Обновить
          </Button>
          <Button
            variant="contained"
            startIcon={<Assessment />}
            onClick={() => window.print()}
          >
            Печать отчета
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
          <Button size="small" onClick={loadStats} sx={{ ml: 2 }}>
            Повторить
          </Button>
        </Alert>
      )}

      {loading && !stats ? (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          {/* Основные метрики */}
          <Grid container spacing={3} mb={4}>
            {statCards.map((card, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Card sx={{ 
                  height: '100%',
                  transition: 'transform 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 4,
                  }
                }}>
                  <CardContent>
                    <Box display="flex" alignItems="center" mb={2}>
                      <Box 
                        sx={{ 
                          color: card.color, 
                          mr: 2,
                          backgroundColor: `${card.color}15`,
                          p: 1,
                          borderRadius: 2,
                        }}
                      >
                        {card.icon}
                      </Box>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="h6" component="div">
                          {card.title}
                        </Typography>
                        <Typography 
                          variant="caption" 
                          color="text.secondary"
                          display="flex"
                          alignItems="center"
                          gap={0.5}
                        >
                          <TrendingUp fontSize="inherit" color={card.trendColor as any} />
                          {card.trend} за месяц
                        </Typography>
                      </Box>
                    </Box>
                    <Typography variant="h4" component="div" fontWeight="bold">
                      {card.value}
                    </Typography>
                    <Typography 
                      variant="body2" 
                      color="text.secondary"
                      mt={1}
                    >
                      {card.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* Прогресс и распределение */}
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3 }}>
                <Box display="flex" alignItems="center" mb={3}>
                  <Timeline color="primary" sx={{ mr: 1 }} />
                  <Typography variant="h6">Активность клиентов</Typography>
                </Box>
                
                <Box mb={3}>
                  <Box display="flex" justifyContent="space-between" mb={1}>
                    <Typography variant="body2">Клиенты с абонементами</Typography>
                    <Typography variant="body2" fontWeight="bold">
                      {calculateActivePercentage().toFixed(1)}%
                    </Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={calculateActivePercentage()} 
                    sx={{ height: 10, borderRadius: 5 }}
                    color="primary"
                  />
                  <Typography variant="caption" color="text.secondary" mt={1}>
                    {stats?.active_memberships || 0} из {stats?.total_clients || 0} клиентов
                  </Typography>
                </Box>

                <Box>
                  <Box display="flex" justifyContent="space-between" mb={1}>
                    <Typography variant="body2">Конверсия новых клиентов</Typography>
                    <Typography variant="body2" fontWeight="bold">
                      {stats && stats.total_clients > 0 
                        ? ((stats.monthly_clients / stats.total_clients) * 100).toFixed(1)
                        : 0}%
                    </Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={stats && stats.total_clients > 0 
                      ? (stats.monthly_clients / stats.total_clients) * 100 
                      : 0} 
                    sx={{ height: 10, borderRadius: 5 }}
                    color="secondary"
                  />
                  <Typography variant="caption" color="text.secondary" mt={1}>
                    {stats?.monthly_clients || 0} новых клиентов
                  </Typography>
                </Box>
              </Paper>
            </Grid>

            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3 }}>
                <Box display="flex" alignItems="center" mb={3}>
                  <PieChart color="primary" sx={{ mr: 1 }} />
                  <Typography variant="h6">Распределение по абонементам</Typography>
                </Box>

                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Абонемент</TableCell>
                        <TableCell align="right">Кол-во</TableCell>
                        <TableCell align="right">Выручка</TableCell>
                        <TableCell align="right">Доля</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {getMembershipDistribution().map((item, index) => (
                        <TableRow key={index}>
                          <TableCell>{item.name}</TableCell>
                          <TableCell align="right">{item.count}</TableCell>
                          <TableCell align="right">{formatCurrency(item.revenue)}</TableCell>
                          <TableCell align="right">
                            <Box display="flex" alignItems="center" justifyContent="flex-end" gap={1}>
                              <LinearProgress 
                                variant="determinate" 
                                value={item.percentage} 
                                sx={{ width: 60, height: 6, borderRadius: 3 }}
                                color="primary"
                              />
                              <Typography variant="body2">
                                {item.percentage.toFixed(1)}%
                              </Typography>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>

                {stats?.membership_stats && Object.keys(stats.membership_stats).length === 0 && (
                  <Alert severity="info" sx={{ mt: 2 }}>
                    Нет данных о распределении абонементов
                  </Alert>
                )}
              </Paper>
            </Grid>
          </Grid>

          {/* Сводка */}
          {stats && (
            <Paper sx={{ p: 3, mt: 3, backgroundColor: '#f8f9fa' }}>
              <Typography variant="h6" gutterBottom>
                Сводка за {new Date(stats.timestamp).toLocaleDateString('ru-RU')}
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2">
                    <strong>Средний чек:</strong> {
                      stats.total_clients > 0 
                        ? formatCurrency(stats.total_revenue / stats.total_clients)
                        : formatCurrency(0)
                    }
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2">
                    <strong>Доход на клиента:</strong> {
                      stats.active_memberships > 0
                        ? formatCurrency(stats.total_revenue / stats.active_memberships)
                        : formatCurrency(0)
                    }
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary">
                    <strong>Рекомендация:</strong> {
                      calculateActivePercentage() < 50 
                        ? 'Увеличьте активность клиентов через промо-акции и рассылки'
                        : 'Отличный показатель активности! Продолжайте в том же духе'
                    }
                  </Typography>
                </Grid>
              </Grid>
            </Paper>
          )}
        </>
      )}
    </Box>
  );
};

export default Statistics;
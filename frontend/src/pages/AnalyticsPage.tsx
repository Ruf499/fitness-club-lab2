import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  ToggleButton,
  ToggleButtonGroup,
  IconButton,
  Tooltip,
  LinearProgress,
  Alert,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  Equalizer,
  PieChart,
  CalendarToday,
  Download,
  Refresh,
  FilterList,
  DateRange,
  BarChart,
  ShowChart,
  Warning,
  Info,
} from '@mui/icons-material';
import Statistics from '../components/Statistics';
import { statsApi } from '../services/api';
import { Statistics as StatsType } from '../types';

const AnalyticsPage: React.FC = () => {
  const [timeRange, setTimeRange] = useState('month');
  const [chartType, setChartType] = useState('bar');
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<StatsType | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStats();
  }, [timeRange]);

  const loadStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await statsApi.get();
      setStats(response.data);
    } catch (err: any) {
      setError(err.message || 'Ошибка загрузки аналитики');
    } finally {
      setLoading(false);
    }
  };

  const handleTimeRangeChange = (event: any) => {
    setTimeRange(event.target.value);
  };

  const handleChartTypeChange = (event: React.MouseEvent<HTMLElement>, newType: string | null) => {
    if (newType !== null) {
      setChartType(newType);
    }
  };

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0,
    });
  };

  // Пример данных для таблицы
  const monthlyTrend = [
    { month: 'Янв', clients: 12, revenue: 36000, growth: 15 },
    { month: 'Фев', clients: 15, revenue: 45000, growth: 25 },
    { month: 'Мар', clients: 18, revenue: 54000, growth: 20 },
    { month: 'Апр', clients: 22, revenue: 66000, growth: 22 },
    { month: 'Май', clients: 25, revenue: 75000, growth: 14 },
    { month: 'Июн', clients: 28, revenue: 84000, growth: 12 },
    { month: 'Июл', clients: 32, revenue: 96000, growth: 14 },
    { month: 'Авг', clients: 35, revenue: 105000, growth: 9 },
    { month: 'Сен', clients: 38, revenue: 114000, growth: 9 },
    { month: 'Окт', clients: 42, revenue: 126000, growth: 11 },
    { month: 'Ноя', clients: 45, revenue: 135000, growth: 7 },
    { month: 'Дек', clients: 48, revenue: 144000, growth: 7 },
  ];

  const kpiMetrics = [
    { name: 'Средний чек', value: 3200, target: 3500, status: 'warning' },
    { name: 'Конверсия', value: 45, target: 50, unit: '%', status: 'warning' },
    { name: 'Удержание', value: 78, target: 80, unit: '%', status: 'success' },
    { name: 'NPS', value: 72, target: 75, unit: 'баллов', status: 'success' },
  ];

  const calculateProgress = (value: number, target: number) => {
    return Math.min((value / target) * 100, 100);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'success';
      case 'warning': return 'warning';
      case 'danger': return 'error';
      default: return 'info';
    }
  };

  return (
    <Box>
      {/* Заголовок и фильтры */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <Typography variant="h4" gutterBottom>
              Расширенная аналитика
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Подробные метрики и KPI для принятия бизнес-решений
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box display="flex" gap={2} justifyContent="flex-end" flexWrap="wrap">
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Период</InputLabel>
                <Select value={timeRange} onChange={handleTimeRangeChange} label="Период">
                  <MenuItem value="week">Неделя</MenuItem>
                  <MenuItem value="month">Месяц</MenuItem>
                  <MenuItem value="quarter">Квартал</MenuItem>
                  <MenuItem value="year">Год</MenuItem>
                </Select>
              </FormControl>

              <ToggleButtonGroup
                value={chartType}
                exclusive
                onChange={handleChartTypeChange}
                size="small"
              >
                <ToggleButton value="bar">
                  <Tooltip title="Столбчатая диаграмма">
                    <BarChart />
                  </Tooltip>
                </ToggleButton>
                <ToggleButton value="line">
                  <Tooltip title="Линейный график">
                    <ShowChart />
                  </Tooltip>
                </ToggleButton>
                <ToggleButton value="pie">
                  <Tooltip title="Круговая диаграмма">
                    <PieChart />
                  </Tooltip>
                </ToggleButton>
              </ToggleButtonGroup>

              <Button
                variant="outlined"
                startIcon={<Download />}
                onClick={() => showExportDialog()}
              >
                Экспорт
              </Button>
              <Button
                variant="contained"
                startIcon={<Refresh />}
                onClick={loadStats}
                disabled={loading}
              >
                Обновить
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
          <Button size="small" onClick={loadStats} sx={{ ml: 2 }}>
            Повторить
          </Button>
        </Alert>
      )}

      {loading && <LinearProgress sx={{ mb: 2 }} />}

      {/* Основная статистика */}
      <Box mb={4}>
        <Statistics />
      </Box>

      {/* KPI метрики */}
      <Grid container spacing={3} mb={4}>
        {kpiMetrics.map((metric, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="h6" color="text.secondary">
                    {metric.name}
                  </Typography>
                  <IconButton size="small" color={getStatusColor(metric.status)}>
                    {metric.status === 'success' ? <TrendingUp /> : <Warning />}
                  </IconButton>
                </Box>
                
                <Typography variant="h4" component="div" gutterBottom>
                  {metric.value}{metric.unit || ''}
                </Typography>
                
                <Box display="flex" alignItems="center" gap={1} mb={1}>
                  <Typography variant="body2" color="text.secondary">
                    Цель: {metric.target}{metric.unit || ''}
                  </Typography>
                  <Typography 
                    variant="body2" 
                    color={metric.value >= metric.target ? 'success.main' : 'error.main'}
                  >
                    {metric.value >= metric.target ? '✓' : '✗'}
                  </Typography>
                </Box>
                
                <LinearProgress 
                  variant="determinate" 
                  value={calculateProgress(metric.value, metric.target)} 
                  color={getStatusColor(metric.status)}
                  sx={{ height: 8, borderRadius: 4 }}
                />
                
                <Typography variant="caption" color="text.secondary" mt={1}>
                  {((metric.value / metric.target) * 100).toFixed(1)}% от цели
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Детальная аналитика */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Box display="flex" alignItems="center" mb={3}>
              <TrendingUp sx={{ mr: 1, color: 'primary.main' }} />
              <Typography variant="h6">Динамика по месяцам</Typography>
            </Box>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Месяц</TableCell>
                    <TableCell align="right">Клиенты</TableCell>
                    <TableCell align="right">Выручка</TableCell>
                    <TableCell align="right">Рост</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {monthlyTrend.map((item, index) => (
                    <TableRow key={index} hover>
                      <TableCell>{item.month}</TableCell>
                      <TableCell align="right">{item.clients}</TableCell>
                      <TableCell align="right">{formatCurrency(item.revenue)}</TableCell>
                      <TableCell align="right">
                        <Box display="flex" alignItems="center" justifyContent="flex-end" gap={0.5}>
                          {item.growth >= 0 ? (
                            <TrendingUp fontSize="small" color="success" />
                          ) : (
                            <TrendingDown fontSize="small" color="error" />
                          )}
                          <Typography 
                            variant="body2" 
                            color={item.growth >= 0 ? 'success.main' : 'error.main'}
                          >
                            {item.growth >= 0 ? '+' : ''}{item.growth}%
                          </Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Box display="flex" alignItems="center" mb={3}>
              <Equalizer sx={{ mr: 1, color: 'secondary.main' }} />
              <Typography variant="h6">Распределение по времени</Typography>
            </Box>
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Пиковые часы посещений
              </Typography>
              <Grid container spacing={1} mb={3}>
                {[
                  { time: '8:00-10:00', percent: 85 },
                  { time: '12:00-14:00', percent: 45 },
                  { time: '17:00-19:00', percent: 95 },
                  { time: '20:00-22:00', percent: 65 },
                ].map((item, index) => (
                  <Grid item xs={12} key={index}>
                    <Box display="flex" alignItems="center" mb={1}>
                      <Typography variant="body2" sx={{ width: 80 }}>
                        {item.time}
                      </Typography>
                      <Box flex={1} ml={1}>
                        <LinearProgress 
                          variant="determinate" 
                          value={item.percent} 
                          sx={{ height: 10, borderRadius: 5 }}
                          color={item.percent > 80 ? 'primary' : 'secondary'}
                        />
                      </Box>
                      <Typography variant="body2" sx={{ width: 40, textAlign: 'right' }}>
                        {item.percent}%
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>

              <Typography variant="subtitle2" gutterBottom>
                Популярные дни недели
              </Typography>
              <Grid container spacing={1}>
                {[
                  { day: 'Пн', visits: 120 },
                  { day: 'Вт', visits: 145 },
                  { day: 'Ср', visits: 130 },
                  { day: 'Чт', visits: 155 },
                  { day: 'Пт', visits: 180 },
                  { day: 'Сб', visits: 210 },
                  { day: 'Вс', visits: 190 },
                ].map((item, index) => (
                  <Grid item xs={12} sm={6} md={4} key={index}>
                    <Card variant="outlined" sx={{ p: 1 }}>
                      <Typography align="center" variant="body2">
                        {item.day}
                      </Typography>
                      <Typography align="center" variant="h6">
                        {item.visits}
                      </Typography>
                      <Typography align="center" variant="caption" color="text.secondary">
                        посещений
                      </Typography>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Рекомендации и выводы */}
      <Paper sx={{ p: 3, mt: 3, backgroundColor: '#f8f9fa' }}>
        <Typography variant="h6" gutterBottom>
          <Info sx={{ mr: 1, verticalAlign: 'middle' }} />
          Рекомендации по аналитике
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Alert severity="success" icon={false}>
              <Typography variant="subtitle2" gutterBottom>
                Сильные стороны
              </Typography>
              <ul style={{ margin: 0, paddingLeft: 20 }}>
                <li>Высокий рост новых клиентов (+25% за месяц)</li>
                <li>Хорошее удержание клиентов (78%)</li>
                <li>Стабильный рост выручки</li>
              </ul>
            </Alert>
          </Grid>
          <Grid item xs={12} md={6}>
            <Alert severity="warning" icon={false}>
              <Typography variant="subtitle2" gutterBottom>
                Области для улучшения
              </Typography>
              <ul style={{ margin: 0, paddingLeft: 20 }}>
                <li>Увеличить средний чек до целевого значения</li>
                <li>Улучшить конверсию пробных занятий</li>
                <li>Снизить нагрузку в пиковые часы</li>
              </ul>
            </Alert>
          </Grid>
          <Grid item xs={12}>
            <Alert severity="info">
              <strong>Следующие шаги:</strong> Запустите промо-акцию в выходные дни для 
              распределения нагрузки и предложите апгрейд абонементов текущим клиентам.
            </Alert>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

// Вспомогательная функция (заглушка)
const showExportDialog = () => {
  alert('Экспорт аналитики в форматах CSV, Excel или PDF будет доступен в следующем обновлении.');
};

export default AnalyticsPage;
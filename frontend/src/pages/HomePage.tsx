import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Button,
  Alert,
  Chip,
  LinearProgress,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  FitnessCenter,
  Schedule,
  LocationOn,
  Phone,
  WhatsApp,
  Email,
  Instagram,
  Facebook,
  ArrowForward,
  TrendingUp,
  Groups,
} from '@mui/icons-material';
import Statistics from '../components/Statistics';
import { statsApi } from '../services/api';

const HomePage: React.FC = () => {
  const [quickStats, setQuickStats] = useState({
    totalClients: 0,
    activeMemberships: 0,
    todayVisits: 12,
    monthlyRevenue: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadQuickStats();
  }, []);

  const loadQuickStats = async () => {
    try {
      const response = await statsApi.get();
      setQuickStats({
        totalClients: response.data.total_clients,
        activeMemberships: response.data.active_memberships,
        todayVisits: 12, // В реальном приложении получать из API
        monthlyRevenue: response.data.total_revenue,
      });
    } catch (error) {
      console.error('Ошибка загрузки статистики:', error);
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: <FitnessCenter />,
      title: 'Современное оборудование',
      description: 'Тренажеры последнего поколения',
    },
    {
      icon: <Groups />,
      title: 'Профессиональные тренеры',
      description: 'Индивидуальный подход к каждому',
    },
    {
      icon: <Schedule />,
      title: 'Гибкий график',
      description: 'Работаем с 6:00 до 23:00',
    },
    {
      icon: <TrendingUp />,
      title: 'Быстрый результат',
      description: 'Видимый прогресс за 30 дней',
    },
  ];

  const contactMethods = [
    { icon: <Phone />, label: '+7 (495) 123-45-67', action: 'tel:+74951234567' },
    { icon: <WhatsApp />, label: 'WhatsApp', action: 'https://wa.me/79161234567' },
    { icon: <Email />, label: 'info@fitness.ru', action: 'mailto:info@fitness.ru' },
    { icon: <Instagram />, label: '@fitnessclub', action: 'https://instagram.com/fitnessclub' },
    { icon: <Facebook />, label: 'Fitness Club', action: 'https://facebook.com/fitnessclub' },
  ];

  return (
    <Box>
      {/* Герой-секция */}
      <Paper 
        elevation={0} 
        sx={{ 
          p: { xs: 3, md: 6 }, 
          mb: 4, 
          background: 'linear-gradient(135deg, #1976d2 0%, #21CBF3 100%)',
          color: 'white',
          borderRadius: 2,
        }}
      >
        <Grid container spacing={4} alignItems="center">
          <Grid item xs={12} md={6}>
            <Typography variant="h3" gutterBottom fontWeight="bold">
              Добро пожаловать в Фитнес-клуб Pro
            </Typography>
            <Typography variant="h6" gutterBottom sx={{ opacity: 0.9 }}>
              Премиум оборудование, профессиональные тренеры и индивидуальный подход
            </Typography>
            <Box mt={4} display="flex" gap={2}>
              <Button 
                variant="contained" 
                size="large" 
                sx={{ 
                  backgroundColor: 'white', 
                  color: '#1976d2',
                  '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.9)' }
                }}
                endIcon={<ArrowForward />}
              >
                Записаться на пробное
              </Button>
              <Button 
                variant="outlined" 
                size="large" 
                sx={{ 
                  color: 'white', 
                  borderColor: 'white',
                  '&:hover': { borderColor: 'white', backgroundColor: 'rgba(255, 255, 255, 0.1)' }
                }}
              >
                Узнать больше
              </Button>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box 
              component="img"
              src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800"
              alt="Фитнес клуб"
              sx={{ 
                width: '100%', 
                borderRadius: 2,
                boxShadow: 6,
                display: { xs: 'none', md: 'block' }
              }}
            />
          </Grid>
        </Grid>
      </Paper>

      {/* Быстрая статистика */}
      <Grid container spacing={2} mb={4}>
        <Grid item xs={6} sm={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom variant="body2">
                Всего клиентов
              </Typography>
              {loading ? (
                <LinearProgress sx={{ mb: 1 }} />
              ) : (
                <Typography variant="h4">
                  {quickStats.totalClients}
                </Typography>
              )}
              <Chip label="+12%" size="small" color="success" />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom variant="body2">
                Активные абонементы
              </Typography>
              {loading ? (
                <LinearProgress sx={{ mb: 1 }} />
              ) : (
                <Typography variant="h4">
                  {quickStats.activeMemberships}
                </Typography>
              )}
              <Chip label="+8%" size="small" color="success" />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom variant="body2">
                Посещений сегодня
              </Typography>
              <Typography variant="h4">
                {quickStats.todayVisits}
              </Typography>
              <Chip label="+3" size="small" color="info" />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom variant="body2">
                Выручка за месяц
              </Typography>
              {loading ? (
                <LinearProgress sx={{ mb: 1 }} />
              ) : (
                <Typography variant="h4">
                  {quickStats.monthlyRevenue.toLocaleString('ru-RU')} ₽
                </Typography>
              )}
              <Chip label="+18%" size="small" color="success" />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Подробная статистика */}
      <Box mb={4}>
        <Statistics />
      </Box>

      {/* Преимущества */}
      <Box mb={4}>
        <Typography variant="h5" gutterBottom>
          Наши преимущества
        </Typography>
        <Grid container spacing={3}>
          {features.map((feature, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Box sx={{ color: 'primary.main', mb: 2 }}>
                    {feature.icon}
                  </Box>
                  <Typography variant="h6" gutterBottom>
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Контакты */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Контактная информация
              </Typography>
              <Box mt={2}>
                {contactMethods.map((method, index) => (
                  <Box 
                    key={index} 
                    display="flex" 
                    alignItems="center" 
                    mb={2}
                    component="a"
                    href={method.action}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ 
                      textDecoration: 'none', 
                      color: 'inherit',
                      '&:hover': { color: 'primary.main' }
                    }}
                  >
                    <IconButton size="small" sx={{ mr: 2 }}>
                      {method.icon}
                    </IconButton>
                    <Typography>{method.label}</Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Расположение
              </Typography>
              <Box display="flex" alignItems="center" mb={2}>
                <LocationOn sx={{ mr: 1, color: 'primary.main' }} />
                <Typography>г. Москва, ул. Спортивная, 10</Typography>
              </Box>
              <Box 
                component="iframe"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2245.373740716024!2d37.6176333!3d55.751244!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x46b54a50b315e573%3A0xa886bf5a3d9b2e68!2z0JzQvtGB0LrQstCw!5e0!3m2!1sru!2sru!4v1581879470000!5m2!1sru!2sru"
                width="100%"
                height="200"
                frameBorder="0"
                style={{ border: 0, borderRadius: 8 }}
                allowFullScreen
              />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Информационное уведомление */}
      <Alert 
        severity="info" 
        sx={{ mt: 4 }}
        action={
          <Button color="inherit" size="small">
            Подробнее
          </Button>
        }
      >
        Система автоматически обновляет статистику каждые 30 минут. 
        Для получения актуальных данных нажмите "Обновить" в разделе статистики.
      </Alert>
    </Box>
  );
};

export default HomePage;
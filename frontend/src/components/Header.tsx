import React, { useState, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Badge,
  Menu,
  MenuItem,
  Avatar,
  Chip,
  LinearProgress,
} from '@mui/material';
import {
  FitnessCenter,
  Notifications,
  AccountCircle,
  Menu as MenuIcon,
  Settings,
  ExitToApp,
} from '@mui/icons-material';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { healthApi } from '../services/api';

const Header: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [notificationsAnchorEl, setNotificationsAnchorEl] = useState<null | HTMLElement>(null);
  const [apiStatus, setApiStatus] = useState<'healthy' | 'unhealthy' | 'checking'>('checking');
  const [notifications] = useState([
    { id: 1, text: 'Новый клиент зарегистрирован', time: '10 мин назад' },
    { id: 2, text: 'Абонемент истекает завтра', time: '1 час назад' },
    { id: 3, text: 'Достигнут рекорд по выручке', time: '2 часа назад' },
  ]);

  const navItems = [
    { path: '/', label: 'Главная', exact: true },
    { path: '/clients', label: 'Клиенты' },
    { path: '/memberships', label: 'Абонементы' },
    { path: '/analytics', label: 'Аналитика' },
  ];

  useEffect(() => {
    checkApiHealth();
    const interval = setInterval(checkApiHealth, 30000); // Проверка каждые 30 секунд
    return () => clearInterval(interval);
  }, []);

  const checkApiHealth = async () => {
    try {
      await healthApi.check();
      setApiStatus('healthy');
    } catch (error) {
      setApiStatus('unhealthy');
    }
  };

  const isActive = (path: string, exact = false) => {
    return exact ? location.pathname === path : location.pathname.startsWith(path);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleNotificationsOpen = (event: React.MouseEvent<HTMLElement>) => {
    setNotificationsAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
    setNotificationsAnchorEl(null);
  };

  const handleLogout = () => {
    handleClose();
    navigate('/login'); // В реальном приложении здесь будет логика выхода
  };

  const getStatusColor = () => {
    switch (apiStatus) {
      case 'healthy': return 'success';
      case 'unhealthy': return 'error';
      default: return 'warning';
    }
  };

  const getStatusText = () => {
    switch (apiStatus) {
      case 'healthy': return 'API онлайн';
      case 'unhealthy': return 'API оффлайн';
      default: return 'Проверка...';
    }
  };

  return (
    <>
      <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
        <Toolbar>
          {/* Логотип и название */}
          <Box display="flex" alignItems="center" mr={3}>
            <FitnessCenter sx={{ mr: 1 }} />
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              Фитнес-клуб Pro
            </Typography>
          </Box>

          {/* Навигация */}
          <Box sx={{ display: { xs: 'none', md: 'flex' }, flexGrow: 1 }}>
            {navItems.map((item) => (
              <Button
                key={item.path}
                color="inherit"
                component={Link}
                to={item.path}
                sx={{
                  mx: 0.5,
                  fontWeight: isActive(item.path, item.exact) ? 'bold' : 'normal',
                  backgroundColor: isActive(item.path, item.exact) 
                    ? 'rgba(255, 255, 255, 0.15)' 
                    : 'transparent',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  },
                }}
              >
                {item.label}
              </Button>
            ))}
          </Box>

          {/* Статус API */}
          <Chip
            label={getStatusText()}
            color={getStatusColor() as any}
            size="small"
            sx={{ mr: 2, color: 'white' }}
          />

          {/* Уведомления */}
          <IconButton
            color="inherit"
            onClick={handleNotificationsOpen}
            sx={{ mr: 1 }}
          >
            <Badge badgeContent={notifications.length} color="error">
              <Notifications />
            </Badge>
          </IconButton>

          {/* Меню пользователя */}
          <Box display="flex" alignItems="center">
            <Typography variant="body2" sx={{ mr: 1, display: { xs: 'none', sm: 'block' } }}>
              Администратор
            </Typography>
            <IconButton
              color="inherit"
              onClick={handleMenuOpen}
              size="small"
            >
              <Avatar sx={{ width: 32, height: 32 }}>
                <AccountCircle />
              </Avatar>
            </IconButton>
          </Box>

          {/* Меню уведомлений */}
          <Menu
            anchorEl={notificationsAnchorEl}
            open={Boolean(notificationsAnchorEl)}
            onClose={handleClose}
            PaperProps={{
              sx: { width: 320, maxHeight: 400 },
            }}
          >
            <MenuItem disabled>
              <Typography variant="subtitle2">Уведомления</Typography>
            </MenuItem>
            {notifications.map((notification) => (
              <MenuItem key={notification.id} onClick={handleClose}>
                <Box>
                  <Typography variant="body2">{notification.text}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {notification.time}
                  </Typography>
                </Box>
              </MenuItem>
            ))}
            {notifications.length === 0 && (
              <MenuItem disabled>
                <Typography variant="body2" color="text.secondary">
                  Нет новых уведомлений
                </Typography>
              </MenuItem>
            )}
          </Menu>

          {/* Меню пользователя */}
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleClose}
          >
            <MenuItem onClick={handleClose}>
              <AccountCircle sx={{ mr: 1 }} />
              Профиль
            </MenuItem>
            <MenuItem onClick={handleClose}>
              <Settings sx={{ mr: 1 }} />
              Настройки
            </MenuItem>
            <MenuItem onClick={handleLogout}>
              <ExitToApp sx={{ mr: 1 }} />
              Выйти
            </MenuItem>
          </Menu>
        </Toolbar>
        
        {/* Прогресс-бар при проверке API */}
        {apiStatus === 'checking' && (
          <LinearProgress color="info" sx={{ height: 2 }} />
        )}
      </AppBar>
      
      {/* Отступ для фиксированного AppBar */}
      <Toolbar />
    </>
  );
};

export default Header;
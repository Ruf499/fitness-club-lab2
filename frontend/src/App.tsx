import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Container, CssBaseline, ThemeProvider, createTheme, Box, CircularProgress, Alert } from '@mui/material';
import Header from './components/Header';
import HomePage from './pages/HomePage';
import ClientsPage from './pages/ClientsPage';
import MembershipsPage from './pages/MembershipsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import { healthApi } from './services/api';
import './App.css';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
      light: '#42a5f5',
      dark: '#1565c0',
    },
    secondary: {
      main: '#dc004e',
      light: '#ff4081',
      dark: '#9a0036',
    },
    background: {
      default: '#f5f5f5',
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
    },
    h2: {
      fontWeight: 600,
    },
    h3: {
      fontWeight: 600,
    },
    h4: {
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
  },
});

function App() {
  const [apiHealth, setApiHealth] = useState<'healthy' | 'unhealthy' | 'checking'>('checking');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkApiConnection();
  }, []);

  const checkApiConnection = async () => {
    try {
      await healthApi.check();
      setApiHealth('healthy');
    } catch (error) {
      console.error('API connection failed:', error);
      setApiHealth('unhealthy');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <div className="App">
          <Header />
          
          {apiHealth === 'unhealthy' && (
            <Alert 
              severity="error" 
              sx={{ 
                position: 'fixed', 
                top: 70, 
                left: 0, 
                right: 0, 
                zIndex: 1000,
                borderRadius: 0,
              }}
              action={
                <Button color="inherit" size="small" onClick={checkApiConnection}>
                  Повторить
                </Button>
              }
            >
              Не удалось подключиться к серверу. Проверьте, запущен ли бэкенд на порту 5000.
            </Alert>
          )}

          <Container maxWidth="xl" sx={{ mt: 3, mb: 4 }}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/clients" element={<ClientsPage />} />
              <Route path="/memberships" element={<MembershipsPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Container>

          {/* Футер */}
          <Box 
            component="footer"
            sx={{ 
              py: 3, 
              px: 2, 
              mt: 'auto', 
              backgroundColor: 'background.paper',
              borderTop: 1,
              borderColor: 'divider',
              textAlign: 'center',
            }}
          >
            <Typography variant="body2" color="text.secondary">
              © {new Date().getFullYear()} Фитнес-клуб Pro. Лабораторная работа №2. REST API + React.
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block" mt={1}>
              API статус: {apiHealth === 'healthy' ? '✅ Онлайн' : '❌ Оффлайн'}
            </Typography>
          </Box>
        </div>
      </Router>
    </ThemeProvider>
  );
}

// Не забудьте добавить импорт Button и Typography
import { Button, Typography } from '@mui/material';

export default App;
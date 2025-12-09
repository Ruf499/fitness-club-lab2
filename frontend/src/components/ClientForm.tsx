import React, { useState, useEffect } from 'react';
import {
  TextField,
  Button,
  Box,
  Grid,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Alert,
  InputAdornment,
  Paper,
} from '@mui/material';
import { Person, Email, Phone, CalendarToday } from '@mui/icons-material';
import { Client, Membership } from '../types';
import { membershipApi } from '../services/api';

interface ClientFormProps {
  initialData?: Client | null;
  onSubmit: (data: Omit<Client, 'id'>) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

const ClientForm: React.FC<ClientFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  loading = false,
}) => {
  const [formData, setFormData] = useState<Omit<Client, 'id'>>({
    name: '',
    email: '',
    phone: '+7',
    join_date: new Date().toISOString().split('T')[0],
    membership_id: null,
  });

  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    loadMemberships();
  }, []);

  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        join_date: initialData.join_date.split('T')[0], // Оставляем только дату
      });
    }
  }, [initialData]);

  const loadMemberships = async () => {
    try {
      const response = await membershipApi.getAll();
      setMemberships(response.data);
    } catch (error) {
      console.error('Ошибка загрузки абонементов:', error);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Имя обязательно';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email обязателен';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Неверный формат email';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Телефон обязателен';
    } else if (!/^\+7\d{10}$/.test(formData.phone)) {
      newErrors.phone = 'Формат: +7XXXXXXXXXX';
    }

    if (!formData.join_date) {
      newErrors.join_date = 'Дата регистрации обязательна';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    
    // Очищаем ошибку при изменении поля
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    setFormError(null);
  };

  const handleSelectChange = (e: any) => {
    const value = e.target.value === '' ? null : Number(e.target.value);
    setFormData((prev) => ({
      ...prev,
      membership_id: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      await onSubmit(formData);
    } catch (error: any) {
      setFormError(error.message || 'Ошибка сохранения');
    }
  };

  return (
    <Paper elevation={0} sx={{ p: 3, backgroundColor: 'background.default' }}>
      <Box component="form" onSubmit={handleSubmit}>
        {formError && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {formError}
          </Alert>
        )}

        <Grid container spacing={3}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Имя клиента *"
              name="name"
              value={formData.name}
              onChange={handleChange}
              disabled={loading}
              error={!!errors.name}
              helperText={errors.name}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Person color="action" />
                  </InputAdornment>
                ),
              }}
              placeholder="Введите полное имя"
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Email *"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              disabled={loading}
              error={!!errors.email}
              helperText={errors.email}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email color="action" />
                  </InputAdornment>
                ),
              }}
              placeholder="example@mail.ru"
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Телефон *"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              disabled={loading}
              error={!!errors.phone}
              helperText={errors.phone}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Phone color="action" />
                  </InputAdornment>
                ),
              }}
              placeholder="+79161234567"
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Дата регистрации *"
              name="join_date"
              type="date"
              value={formData.join_date}
              onChange={handleChange}
              disabled={loading}
              error={!!errors.join_date}
              helperText={errors.join_date}
              InputLabelProps={{ shrink: true }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <CalendarToday color="action" />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Абонемент</InputLabel>
              <Select
                value={formData.membership_id || ''}
                onChange={handleSelectChange}
                label="Абонемент"
                disabled={loading || memberships.length === 0}
              >
                <MenuItem value="">Без абонемента</MenuItem>
                {memberships.map((membership) => (
                  <MenuItem key={membership.id} value={membership.id}>
                    {membership.name} - {membership.price} руб.
                  </MenuItem>
                ))}
              </Select>
              {memberships.length === 0 && (
                <Alert severity="info" sx={{ mt: 1 }} size="small">
                  Создайте абонементы в разделе "Абонементы"
                </Alert>
              )}
            </FormControl>
          </Grid>

          <Grid item xs={12}>
            <Box display="flex" gap={2} justifyContent="flex-end" pt={2}>
              <Button
                variant="outlined"
                onClick={onCancel}
                disabled={loading}
                size="large"
              >
                Отмена
              </Button>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                disabled={loading}
                size="large"
                sx={{ minWidth: 120 }}
              >
                {loading ? 'Сохранение...' : (initialData ? 'Обновить' : 'Создать')}
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Box>
    </Paper>
  );
};

export default ClientForm;
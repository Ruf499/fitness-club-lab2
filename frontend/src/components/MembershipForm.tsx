import React, { useState, useEffect } from 'react';
import {
  TextField,
  Button,
  Box,
  Grid,
  Alert,
  InputAdornment,
  Paper,
  Typography,
  Slider,
} from '@mui/material';
import { AttachMoney, Schedule, Description } from '@mui/icons-material';
import { Membership } from '../types';

interface MembershipFormProps {
  initialData?: Membership | null;
  onSubmit: (data: Omit<Membership, 'id'>) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

const MembershipForm: React.FC<MembershipFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  loading = false,
}) => {
  const [formData, setFormData] = useState<Omit<Membership, 'id'>>({
    name: '',
    price: 3000,
    duration_days: 30,
    description: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    }
  }, [initialData]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Название обязательно';
    } else if (formData.name.length < 3) {
      newErrors.name = 'Минимум 3 символа';
    }

    if (formData.price <= 0) {
      newErrors.price = 'Цена должна быть больше 0';
    } else if (formData.price > 1000000) {
      newErrors.price = 'Максимальная цена 1,000,000 руб.';
    }

    if (formData.duration_days <= 0) {
      newErrors.duration_days = 'Длительность должна быть больше 0 дней';
    } else if (formData.duration_days > 365 * 5) {
      newErrors.duration_days = 'Максимальная длительность 5 лет';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'price' || name === 'duration_days' ? Number(value) : value,
    }));
    
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    setFormError(null);
  };

  const handleSliderChange = (name: string) => (event: Event, value: number | number[]) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value as number,
    }));
  };

  const calculateDailyPrice = () => {
    return formData.price / formData.duration_days;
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

  const priceMarks = [
    { value: 1000, label: '1,000' },
    { value: 10000, label: '10,000' },
    { value: 50000, label: '50,000' },
  ];

  const durationMarks = [
    { value: 7, label: '7 дн.' },
    { value: 30, label: '30 дн.' },
    { value: 90, label: '90 дн.' },
    { value: 365, label: '365 дн.' },
  ];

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
              label="Название абонемента *"
              name="name"
              value={formData.name}
              onChange={handleChange}
              disabled={loading}
              error={!!errors.name}
              helperText={errors.name}
              placeholder="Например: 'Месячный', 'Годовой премиум'"
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <Box mb={2}>
              <Typography gutterBottom>
                Цена абонемента: {formData.price.toLocaleString('ru-RU')} руб.
              </Typography>
              <Slider
                value={formData.price}
                onChange={handleSliderChange('price')}
                aria-labelledby="price-slider"
                valueLabelDisplay="auto"
                step={500}
                min={500}
                max={50000}
                marks={priceMarks}
                disabled={loading}
                sx={{ mb: 2 }}
              />
            </Box>
            <TextField
              fullWidth
              label="Цена (руб.) *"
              name="price"
              type="number"
              value={formData.price}
              onChange={handleChange}
              disabled={loading}
              error={!!errors.price}
              helperText={errors.price}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <AttachMoney color="action" />
                  </InputAdornment>
                ),
                inputProps: { min: 500, max: 50000, step: 500 }
              }}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <Box mb={2}>
              <Typography gutterBottom>
                Длительность: {formData.duration_days} дней
              </Typography>
              <Slider
                value={formData.duration_days}
                onChange={handleSliderChange('duration_days')}
                aria-labelledby="duration-slider"
                valueLabelDisplay="auto"
                step={1}
                min={1}
                max={365}
                marks={durationMarks}
                disabled={loading}
                sx={{ mb: 2 }}
              />
            </Box>
            <TextField
              fullWidth
              label="Длительность (дни) *"
              name="duration_days"
              type="number"
              value={formData.duration_days}
              onChange={handleChange}
              disabled={loading}
              error={!!errors.duration_days}
              helperText={errors.duration_days}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Schedule color="action" />
                  </InputAdornment>
                ),
                inputProps: { min: 1, max: 365 }
              }}
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Описание"
              name="description"
              value={formData.description}
              onChange={handleChange}
              disabled={loading}
              multiline
              rows={3}
              placeholder="Опишите преимущества абонемента..."
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Description color="action" />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>

          <Grid item xs={12}>
            <Alert severity="info" icon={false}>
              <Typography variant="body2">
                <strong>Расчет:</strong> Цена за день: {calculateDailyPrice().toFixed(2)} руб.
                {initialData && calculateDailyPrice() !== initialData.price / initialData.duration_days && (
                  <span style={{ color: 'green', marginLeft: 8 }}>
                    {calculateDailyPrice() < (initialData.price / initialData.duration_days) ? '↓' : '↑'}
                    {Math.abs(calculateDailyPrice() - (initialData.price / initialData.duration_days)).toFixed(2)} руб.
                  </span>
                )}
              </Typography>
            </Alert>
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

export default MembershipForm;
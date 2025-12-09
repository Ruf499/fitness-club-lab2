import React, { useState, useEffect, useRef } from 'react';
import {
  TextField,
  Button,
  Box,
  IconButton,
  InputAdornment,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Typography,
  Fade,
} from '@mui/material';
import { Search, Clear, Person, History, TrendingUp } from '@mui/icons-material';
import { Client } from '../types';
import { clientApi } from '../services/api';

interface SearchBarProps {
  onSearch: (query: string) => void;
  placeholder?: string;
  fullWidth?: boolean;
  showSuggestions?: boolean;
}

const SearchBar: React.FC<SearchBarProps> = ({ 
  onSearch, 
  placeholder = 'Поиск клиентов...',
  fullWidth = true,
  showSuggestions = true,
}) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Client[]>([]);
  const [showSuggestionsList, setShowSuggestionsList] = useState(false);
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);

  // Загрузка последних поисков из localStorage
  useEffect(() => {
    const saved = localStorage.getItem('recentSearches');
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
  }, []);

  // Сохранение поисков
  const saveSearch = (search: string) => {
    if (!search.trim()) return;
    
    const updated = [search, ...recentSearches.filter(s => s !== search)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));
  };

  // Обработка поиска с задержкой
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (query.trim().length >= 2) {
        setLoading(true);
        try {
          const response = await clientApi.search(query);
          setSuggestions(response.data.slice(0, 5)); // Показываем только 5 результатов
          setShowSuggestionsList(true);
        } catch (error) {
          console.error('Ошибка поиска:', error);
        } finally {
          setLoading(false);
        }
      } else {
        setSuggestions([]);
        setShowSuggestionsList(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  // Клик вне поиска
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestionsList(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = () => {
    if (query.trim()) {
      saveSearch(query);
      onSearch(query);
      setShowSuggestionsList(false);
    }
  };

  const handleClear = () => {
    setQuery('');
    setSuggestions([]);
    setShowSuggestionsList(false);
    onSearch('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleSuggestionClick = (client: Client) => {
    setQuery(client.name);
    saveSearch(client.name);
    onSearch(client.name);
    setShowSuggestionsList(false);
  };

  const handleRecentSearchClick = (search: string) => {
    setQuery(search);
    onSearch(search);
    setShowSuggestionsList(false);
  };

  return (
    <Box position="relative" ref={searchRef} sx={{ width: fullWidth ? '100%' : 'auto' }}>
      <Paper elevation={1} sx={{ p: 1 }}>
        <Box display="flex" gap={1}>
          <TextField
            fullWidth
            placeholder={placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            onFocus={() => query.length >= 2 && setShowSuggestionsList(true)}
            size="small"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search color={loading ? 'primary' : 'action'} />
                </InputAdornment>
              ),
              endAdornment: query && (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={handleClear} edge="end">
                    <Clear fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <Button
            variant="contained"
            onClick={handleSearch}
            disabled={!query.trim() || loading}
            sx={{ minWidth: 100 }}
          >
            {loading ? '...' : 'Найти'}
          </Button>
        </Box>
      </Paper>

      {/* Список подсказок */}
      <Fade in={showSuggestionsList && showSuggestions}>
        <Paper 
          elevation={4} 
          sx={{ 
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            zIndex: 1300,
            mt: 0.5,
            maxHeight: 400,
            overflow: 'auto',
          }}
        >
          {suggestions.length > 0 ? (
            <>
              <Typography variant="subtitle2" sx={{ p: 2, pb: 1, color: 'text.secondary' }}>
                Найдено клиентов: {suggestions.length}
              </Typography>
              <List dense>
                {suggestions.map((client) => (
                  <ListItem 
                    key={client.id}
                    button
                    onClick={() => handleSuggestionClick(client)}
                    sx={{ '&:hover': { backgroundColor: 'action.hover' } }}
                  >
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
                        <Person fontSize="small" />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={client.name}
                      secondary={
                        <>
                          <Typography component="span" variant="body2" color="text.primary">
                            {client.email}
                          </Typography>
                          <br />
                          {client.phone}
                        </>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            </>
          ) : query.length >= 2 && !loading && (
            <>
              {recentSearches.length > 0 && (
                <>
                  <Typography variant="subtitle2" sx={{ p: 2, pb: 1, color: 'text.secondary' }}>
                    Недавние поиски
                  </Typography>
                  <List dense>
                    {recentSearches.map((search, index) => (
                      <ListItem 
                        key={index}
                        button
                        onClick={() => handleRecentSearchClick(search)}
                        sx={{ '&:hover': { backgroundColor: 'action.hover' } }}
                      >
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: 'grey.300', width: 32, height: 32 }}>
                            <History fontSize="small" />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText primary={search} />
                      </ListItem>
                    ))}
                  </List>
                </>
              )}
              <Box textAlign="center" py={3}>
                <Search sx={{ fontSize: 40, color: 'text.secondary', mb: 1 }} />
                <Typography color="text.secondary">
                  {query.length >= 2 ? 'Ничего не найдено' : 'Введите минимум 2 символа'}
                </Typography>
              </Box>
            </>
          )}

          {query.length >= 2 && suggestions.length > 0 && (
            <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
              <Button
                fullWidth
                variant="outlined"
                size="small"
                startIcon={<TrendingUp />}
                onClick={handleSearch}
              >
                Показать все результаты для "{query}"
              </Button>
            </Box>
          )}
        </Paper>
      </Fade>
    </Box>
  );
};

export default SearchBar;
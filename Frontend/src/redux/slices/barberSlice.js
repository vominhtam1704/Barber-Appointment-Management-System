import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchBarbers = createAsyncThunk(
  'barbers/fetchBarbers',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/barbers', { params: filters });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Lỗi khi lấy dữ liệu thợ cắt');
    }
  }
);

const initialState = {
  barbers: [],
  loading: false,
  error: null,
  total: 0
};

const barberSlice = createSlice({
  name: 'barbers',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchBarbers.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchBarbers.fulfilled, (state, action) => {
      state.loading = false;
      state.barbers = action.payload.barbers || [];
      state.total = action.payload.total || 0;
    });
    builder.addCase(fetchBarbers.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });
  }
});

export const { clearError } = barberSlice.actions;
export default barberSlice.reducer;

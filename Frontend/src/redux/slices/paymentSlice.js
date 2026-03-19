import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const payOnline = createAsyncThunk(
  'payments/payOnline',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post('/payments/online', payload);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Thanh toán thất bại');
    }
  }
);

export const createMomoOrder = createAsyncThunk(
  'payments/createMomoOrder',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post('/payments/momo', payload);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Không tạo được liên kết MoMo');
    }
  }
);

const paymentSlice = createSlice({
  name: 'payments',
  initialState: {
    loading: false,
    error: null,
    successMessage: null,
    payment: null
  },
  reducers: {
    clearPaymentStatus: (state) => {
      state.loading = false;
      state.error = null;
      state.successMessage = null;
      state.payment = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(payOnline.pending, (state) => {
      state.loading = true;
      state.error = null;
      state.successMessage = null;
    });
    builder.addCase(payOnline.fulfilled, (state, action) => {
      state.loading = false;
      state.payment = action.payload;
      state.successMessage = 'Thanh toán trực tuyến đã hoàn tất';
    });
    builder.addCase(payOnline.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });
    builder.addCase(createMomoOrder.pending, (state) => {
      state.loading = true;
      state.error = null;
      state.successMessage = null;
    });
    builder.addCase(createMomoOrder.fulfilled, (state, action) => {
      state.loading = false;
      state.payment = action.payload;
    });
    builder.addCase(createMomoOrder.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });
  }
});

export const { clearPaymentStatus } = paymentSlice.actions;
export default paymentSlice.reducer;

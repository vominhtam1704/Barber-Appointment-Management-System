import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchAppointments = createAsyncThunk(
  'appointments/fetchAppointments',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/appointments', { params: filters });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Lỗi khi lấy dữ liệu');
    }
  }
);

export const cancelAppointment = createAsyncThunk(
  'appointments/cancelAppointment',
  async ({ appointment_id }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/appointments/${appointment_id}/status`, { status: 'cancelled' });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Không thể hủy lịch này');
    }
  }
);

export const updateAppointmentStatus = createAsyncThunk(
  'appointments/updateAppointmentStatus',
  async ({ appointment_id, status }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/appointments/${appointment_id}/status`, { status });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Không thể cập nhật trạng thái');
    }
  }
);

export const createAppointment = createAsyncThunk(
  'appointments/createAppointment',
  async (appointmentData, { rejectWithValue }) => {
    try {
      const response = await api.post('/appointments', appointmentData);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Lỗi khi tạo lịch hẹn');
    }
  }
);

export const getAvailableSlots = createAsyncThunk(
  'appointments/getAvailableSlots',
  async (params, { rejectWithValue }) => {
    try {
      const response = await api.get('/appointments/available-slots', { params });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Lỗi khi lấy slot');
    }
  }
);

const initialState = {
  appointments: [],
  availableSlots: [],
  currentAppointment: null,
  loading: false,
  error: null,
  total: 0
};

const appointmentSlice = createSlice({
  name: 'appointments',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    // Fetch Appointments
    builder.addCase(fetchAppointments.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchAppointments.fulfilled, (state, action) => {
      state.loading = false;
      state.appointments = action.payload.appointments;
      state.total = action.payload.total;
    });
    builder.addCase(fetchAppointments.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });

    // Create Appointment
    builder.addCase(createAppointment.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(createAppointment.fulfilled, (state, action) => {
      state.loading = false;
      state.currentAppointment = action.payload;
      state.appointments.push(action.payload);
    });
    builder.addCase(createAppointment.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });

    // Get Available Slots
    builder.addCase(getAvailableSlots.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(getAvailableSlots.fulfilled, (state, action) => {
      state.loading = false;
      state.availableSlots = action.payload.slots;
    });
    builder.addCase(getAvailableSlots.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });

    builder.addCase(cancelAppointment.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(cancelAppointment.fulfilled, (state, action) => {
      state.loading = false;
      state.appointments = state.appointments.map(appt => (
        appt.appointment_id === action.payload.appointment_id ? action.payload : appt
      ));
    });
    builder.addCase(updateAppointmentStatus.fulfilled, (state, action) => {
      state.loading = false;
      state.appointments = state.appointments.map(appt => (
        appt.appointment_id === action.payload.appointment_id ? action.payload : appt
      ));
    });
    builder.addCase(cancelAppointment.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });
  }
});

export const { clearError } = appointmentSlice.actions;
export default appointmentSlice.reducer;

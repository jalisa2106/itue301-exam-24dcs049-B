import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { createAppointment } from '../../lib/api/appointments';
export function useBooking() {
  const [result, setResult] = useState({ busy: false, appointmentNo: '', error: '' });
  const { logout } = useAuth();
  const book = async (body) => {
    setResult({ busy: true, appointmentNo: '', error: '' });
    try {
      const { data } = await createAppointment(body);
      setResult({ busy: false, appointmentNo: data.appointmentNo, error: '' });
    } catch (e) {
      if (e.status === 401) logout(); // ProtectedRoute redirects to /
      else setResult({ busy: false, appointmentNo: '', error: e.message });
    }
  };
  return { ...result, book };
}

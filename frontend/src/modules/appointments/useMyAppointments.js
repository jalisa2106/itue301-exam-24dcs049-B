import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { cancelAppointment, getMyAppointments } from '../../lib/api/appointments';
export function useMyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { logout } = useAuth();
  const fail = (e, message) => { if (e.status === 401) logout(); else setError(message); };
  useEffect(() => {
    (async () => {
      try { setAppointments((await getMyAppointments()).data); }
      catch (e) { fail(e, 'Unable to load your appointments. Please try again.'); }
      finally { setLoading(false); }
    })();
  }, []);
  const cancel = async (appointmentNo) => {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    setError('');
    try {
      const { data } = await cancelAppointment(target._id);
      setAppointments((all) => all.map((a) => (a._id === data._id ? { ...a, status: data.status } : a)));
    } catch (e) { fail(e, e.message); }
  };
  return { appointments, loading, error, cancel };
}

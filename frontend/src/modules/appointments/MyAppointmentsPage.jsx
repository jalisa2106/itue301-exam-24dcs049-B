import { useState } from 'react';
import { EmptyState, ErrorState, Input, Skeleton } from '../../components/ui';
import AppointmentCard from './AppointmentCard';
import { useMyAppointments } from './useMyAppointments';
const options = (...values) => values.map((v) => [v, v]);
const formatDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { timeZone: 'UTC' });
export default function MyAppointmentsPage() {
  const { appointments, loading, error, cancel } = useMyAppointments();
  const [status, setStatus] = useState('All');
  const [type, setType] = useState('All');
  const shown = appointments.filter((a) => (status === 'All' || a.status === status) && (type === 'All' || a.visitType === type));
  return (
    <div className="stack">
      <h1>My appointments</h1>
      <div className="row">
        <Input label="Status" value={status} onChange={(e) => setStatus(e.target.value)} options={options('All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled')} />
        <Input label="Visit type" value={type} onChange={(e) => setType(e.target.value)} options={options('All', 'in-person', 'video')} />
      </div>
      {error && <ErrorState message={error} />}
      {loading ? <Skeleton /> : !error && !shown.length && <EmptyState message="No appointments match. Change the filters or book one." />}
      <div className="stack grid">
        {shown.map((a) => <AppointmentCard key={a._id} {...a} doctorName={a.doctorId.name} date={formatDate(a.date)} onCancel={cancel} />)}
      </div>
    </div>
  );
}

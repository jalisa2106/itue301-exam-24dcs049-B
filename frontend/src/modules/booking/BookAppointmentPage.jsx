import { useState } from 'react';
import { Button, EmptyState, ErrorState, Input, Skeleton, Toast } from '../../components/ui';
import { useDoctors } from '../doctors/useDoctors';
import { useBooking } from './useBooking';
import FeeSummary from './FeeSummary';
const SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];
export default function BookAppointmentPage() {
  const { doctors, loading, error } = useDoctors();
  const booking = useBooking();
  const [form, setForm] = useState({ doctorId: '', date: '', timeSlot: SLOTS[0], visitType: 'in-person' });
  const field = (name) => ({ name, value: form[name], required: true, onChange: (e) => setForm({ ...form, [name]: e.target.value }) });
  if (loading) return <Skeleton />;
  if (error) return <ErrorState message={error} />;
  if (!doctors.length) return <EmptyState message="No doctors are listed yet." />;
  const options = doctors.filter((d) => d.isAvailable).map((d) => [d._id, `${d.name}, ${d.specialization}`]);
  return (
    <form className="stack narrow" onSubmit={(e) => { e.preventDefault(); booking.book(form); }}>
      <h1>Book an appointment</h1>
      <Input label="Doctor" {...field('doctorId')} options={[['', 'Choose a doctor'], ...options]} />
      <Input label="Date" type="date" min={new Date().toISOString().slice(0, 10)} {...field('date')} />
      <Input label="Time slot" {...field('timeSlot')} options={SLOTS.map((s) => [s, s])} />
      <Input label="Visit type" {...field('visitType')} options={[['in-person', 'In person'], ['video', 'Video']]} />
      <FeeSummary doctor={doctors.find((d) => d._id === form.doctorId)} visitType={form.visitType} />
      {booking.error && <ErrorState message={booking.error} />}
      <Button type="submit" disabled={booking.busy}>Book appointment</Button>
      <Toast message={booking.appointmentNo && `Booked: ${booking.appointmentNo}`} />
    </form>
  );
}

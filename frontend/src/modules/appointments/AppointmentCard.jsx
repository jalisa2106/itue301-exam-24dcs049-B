import { Badge, Button, Card } from '../../components/ui';
const TONES = { booked: 'blue', 'checked-in': 'teal', 'in-consultation': 'orange', completed: 'green', cancelled: '' };
export default function AppointmentCard({ appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel }) {
  return (
    <Card>
      <div className="row"><h2>{doctorName}</h2><Badge tone={TONES[status]}>{status}</Badge></div>
      <div>{date} at {timeSlot}, ₹{fee} {visitType === 'video' && <Badge tone="teal">VIDEO</Badge>}</div>
      <small>{appointmentNo}</small>
      {status === 'booked' && <Button variant="secondary" onClick={() => onCancel(appointmentNo)}>Cancel</Button>}
    </Card>
  );
}

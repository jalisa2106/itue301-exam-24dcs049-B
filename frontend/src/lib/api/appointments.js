import { request, mock, USE_MOCKS } from './client';
/** @typedef {{_id:string,appointmentNo:string,doctorId:{name:string,specialization:string},date:string,timeSlot:string,visitType:string,status:string,fee:number}} Appointment */
const item = (n, status, visitType) => ({ _id: `a${n}`, appointmentNo: `MS100${n}`, doctorId: { name: 'Dr. Mehta', specialization: 'General medicine' },
  date: `2026-12-1${n}T00:00:00.000Z`, timeSlot: '10:00', visitType, status, fee: visitType === 'video' ? 400 : 500 });
const list = [item(3, 'booked', 'video'), item(2, 'completed', 'in-person'), item(1, 'cancelled', 'in-person')];
export const createAppointment = (body) => USE_MOCKS
  ? mock({ success: true, data: { ...item(4, 'booked', body.visitType), ...body } })
  : request('/appointments', { method: 'POST', body });
export const getMyAppointments = () => (USE_MOCKS ? mock({ success: true, data: list }) : request('/appointments/my'));
export const cancelAppointment = (id) => USE_MOCKS
  ? mock({ success: true, data: { ...list.find((a) => a._id === id), status: 'cancelled' } })
  : request(`/appointments/${id}/cancel`, { method: 'PATCH' });
export const advanceStatus = (id) => USE_MOCKS
  ? mock({ success: true, data: { ...list.find((a) => a._id === id), status: 'checked-in' } })
  : request(`/appointments/${id}/status`, { method: 'PATCH' });

// Navigation registry: nav and routes both read from here.
import { lazy } from 'react';
import LoginPage from '../modules/auth/LoginPage';
import BookAppointmentPage from '../modules/booking/BookAppointmentPage';
import MyAppointmentsPage from '../modules/appointments/MyAppointmentsPage';
const DoctorPanel = lazy(() => import('../modules/doctor-panel/DoctorPanel'));
export const modules = [
  { path: '/', label: 'Log in', icon: '🔑', Page: LoginPage, guestOnly: true },
  { path: '/book', label: 'Book', icon: '📅', Page: BookAppointmentPage, auth: true, roles: ['patient'] },
  { path: '/my-appointments', label: 'My appointments', icon: '📋', Page: MyAppointmentsPage, auth: true, roles: ['patient'] },
  { path: '/doctor', label: 'Doctor panel', icon: '🩺', Page: DoctorPanel, auth: true, roles: ['doctor'] },
];
export const homeFor = (role) => (role === 'doctor' ? '/doctor' : '/my-appointments');

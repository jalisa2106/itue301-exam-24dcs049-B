import { request, mock, USE_MOCKS } from './client';
/** @typedef {{_id:string,name:string,email:string,phone?:string,role:'patient'|'doctor'|'admin'}} User */
export const register = (body) => USE_MOCKS
  ? mock({ success: true, user: { _id: 'u1', name: body.name, email: body.email, role: 'patient' } })
  : request('/auth/register', { method: 'POST', body });
// Mock only: an email containing "doctor" signs in as a doctor.
export const login = (body) => USE_MOCKS
  ? mock({ success: true, token: 'mock', user: { _id: 'u1', name: 'Asha', email: body.email, role: body.email.includes('doctor') ? 'doctor' : 'patient' } })
  : request('/auth/login', { method: 'POST', body });

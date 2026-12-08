import { request, mock, USE_MOCKS } from './client';
/** @typedef {{_id:string,name:string,specialization:string,consultationFee:number,isAvailable:boolean}} Doctor */
const doctors = [
  { _id: 'd1', name: 'Dr. Mehta', specialization: 'General medicine', consultationFee: 500, isAvailable: true },
  { _id: 'd2', name: 'Dr. Shah', specialization: 'Dermatology', consultationFee: 800, isAvailable: true },
  { _id: 'd3', name: 'Dr. Rao', specialization: 'Cardiology', consultationFee: 1200, isAvailable: false },
];
export const getDoctors = () => (USE_MOCKS ? mock({ success: true, data: doctors }) : request('/doctors'));
export const toggleDoctor = (id) => USE_MOCKS
  ? mock({ success: true, data: { ...doctors.find((d) => d._id === id), isAvailable: false } })
  : request(`/doctors/${id}`, { method: 'PATCH' });

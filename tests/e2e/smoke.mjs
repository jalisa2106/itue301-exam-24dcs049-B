import assert from 'node:assert/strict';

const BASE = 'http://127.0.0.1:5000';

async function api(path, { method = 'GET', token, body } = {}) {
  const t0 = performance.now();
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const ms = +(performance.now() - t0).toFixed(2);
  const data = await res.json().catch(() => ({}));
  return { status: res.status, headers: res.headers, data, ms };
}

(async () => {
  // 1. Health
  const health = await api('/health');
  assert.equal(health.status, 200);
  console.log('HEALTH:', health.status, health.data);

  // 2. Register + duplicate 409
  const email = `smoke_${Date.now()}@medislot.test`;
  const reg = await api('/api/v1/auth/register', {
    method: 'POST',
    body: { name: 'Smoke User', email, password: 'Password123', phone: '' },
  });
  assert.equal(reg.status, 201);
  const dup = await api('/api/v1/auth/register', {
    method: 'POST',
    body: { name: 'Smoke User', email, password: 'Password123' },
  });
  assert.equal(dup.status, 409);
  console.log('REGISTER_DUP_409:', dup.status, dup.data);

  // 3. Login patient + doctor
  const pLogin = await api('/api/v1/auth/login', {
    method: 'POST',
    body: { email, password: 'Password123' },
  });
  assert.equal(pLogin.status, 200);
  const pToken = pLogin.data.token;

  const dLogin = await api('/api/v1/auth/login', {
    method: 'POST',
    body: { email: 'doctor@medislot.test', password: 'Password123' },
  });
  assert.equal(dLogin.status, 200);
  const dToken = dLogin.data.token;

  // 4. Measure 3 MISS + 3 HIT on GET /api/v1/doctors
  const misses = [];
  const hits = [];
  const docInit = await api('/api/v1/doctors');
  const firstDocId = docInit.data.data[0]._id;

  for (let i = 0; i < 3; i++) {
    // Toggle twice? One toggle invalidates cache, so toggle once to bust cache
    await api(`/api/v1/doctors/${firstDocId}`, { method: 'PATCH', token: dToken });
    const m = await api('/api/v1/doctors');
    assert.equal(m.headers.get('x-cache'), 'MISS');
    misses.push(m.ms);
  }
  // Restore original availability
  await api(`/api/v1/doctors/${firstDocId}`, { method: 'PATCH', token: dToken });
  await api('/api/v1/doctors'); // prime cache
  for (let i = 0; i < 3; i++) {
    const h = await api('/api/v1/doctors');
    assert.equal(h.headers.get('x-cache'), 'HIT');
    hits.push(h.ms);
  }
  console.log('CACHE_MISS_MS:', misses);
  console.log('CACHE_HIT_MS:', hits);

  // 5. Book appointment (201 without waiting 2s reminder)
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const booked = await api('/api/v1/appointments', {
    method: 'POST',
    token: pToken,
    body: { doctorId: firstDocId, date: tomorrow, timeSlot: '09:00', visitType: 'video' },
  });
  assert.equal(booked.status, 201);
  assert.ok(booked.ms < 1500, `POST /appointments took ${booked.ms}ms`);
  console.log('BOOK_201:', booked.status, booked.ms, 'ms', booked.data.data.appointmentNo);

  // 6. My appointments
  const mine = await api('/api/v1/appointments/my', { token: pToken });
  assert.equal(mine.status, 200);
  assert.equal(mine.data.data.length, 1);

  // 7. Doctor advances status
  const apptId = booked.data.data._id;
  const adv = await api(`/api/v1/appointments/${apptId}/status`, { method: 'PATCH', token: dToken });
  assert.equal(adv.status, 200);
  assert.equal(adv.data.data.status, 'checked-in');

  // 8. Book + Cancel + Rebook same slot
  const b2 = await api('/api/v1/appointments', {
    method: 'POST',
    token: pToken,
    body: { doctorId: firstDocId, date: tomorrow, timeSlot: '10:00', visitType: 'in-person' },
  });
  assert.equal(b2.status, 201);
  const cancel = await api(`/api/v1/appointments/${b2.data.data._id}/cancel`, { method: 'PATCH', token: pToken });
  assert.equal(cancel.status, 200);
  assert.equal(cancel.data.data.status, 'cancelled');
  const rebook = await api('/api/v1/appointments', {
    method: 'POST',
    token: pToken,
    body: { doctorId: firstDocId, date: tomorrow, timeSlot: '10:00', visitType: 'in-person' },
  });
  assert.equal(rebook.status, 201);

  console.log('E2E_SMOKE_ALL_PASS');
})().catch((e) => {
  console.error('E2E_FAIL:', e);
  process.exit(1);
});

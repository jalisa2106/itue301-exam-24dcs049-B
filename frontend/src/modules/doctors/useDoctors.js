import { useEffect, useState } from 'react';
import { getDoctors } from '../../lib/api/doctors';
export function useDoctors() {
  const [state, setState] = useState({ doctors: [], loading: true, error: '' });
  useEffect(() => {
    getDoctors()
      .then((r) => setState({ doctors: r.data, loading: false, error: '' }))
      .catch((e) => setState({ doctors: [], loading: false, error: e.message }));
  }, []);
  return state;
}

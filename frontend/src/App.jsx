import { Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Shell from './components/layout/Shell';
import ProtectedRoute from './components/layout/ProtectedRoute';
import NotFound from './components/layout/NotFound';
import { modules } from './lib/modules';

export default function App() {
  return (
    <Shell>
      <Suspense fallback={<p role="status">Loading doctor tools…</p>}>
        <Routes>
          {modules.map(({ path, Page, auth, roles }) => (
            <Route key={path} path={path} element={auth ? <ProtectedRoute roles={roles}><Page /></ProtectedRoute> : <Page />} />
          ))}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </Shell>
  );
}

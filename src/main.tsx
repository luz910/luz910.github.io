import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, createHashRouter, RouterProvider, useRouteError } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@fontsource-variable/manrope';
import '@fontsource-variable/newsreader';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/montserrat';
import './index.css';
import { AuthProvider } from './lib/auth';
import App from './App';

async function start() {
  // Solo en la demostración: base de datos simulada en memoria (no se incluye en el sitio real).
  if (import.meta.env.VITE_DEMO) await import('./demo/demo');

  // Después de cada actualización de la web cambian los nombres de algunos archivos internos.
  // Si alguien tenía la página abierta desde antes y pasa a otra sección, el navegador busca el
  // archivo viejo y falla. En ese caso se recarga sola (una vez) y queda con la versión nueva.
  window.addEventListener('vite:preloadError', (e) => {
    e.preventDefault();
    recargarUnaVez();
  });

  const qc = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false } } });
  const routes = [{ path: '*', element: <AuthProvider><App /></AuthProvider>, errorElement: <ErrorDeCarga /> }];
  const router = import.meta.env.VITE_DEMO ? createHashRouter(routes) : createBrowserRouter(routes);

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <QueryClientProvider client={qc}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </StrictMode>,
  );
  // La página cargó bien: se borra la marca de "recarga automática" y el ?r= de la dirección
  try { sessionStorage.removeItem('bq-recarga'); } catch { /* sin almacenamiento */ }
  const u = new URL(location.href);
  if (u.searchParams.has('r')) { u.searchParams.delete('r'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }
}
start();

/** Recarga la página una sola vez cada 10 segundos (evita recargas en cadena). */
function recargarUnaVez() {
  try {
    const last = Number(sessionStorage.getItem('bq-recarga-modulo') || 0);
    if (Date.now() - last < 10_000) return false;
    sessionStorage.setItem('bq-recarga-modulo', String(Date.now()));
  } catch { /* sin almacenamiento: se recarga igual */ }
  location.reload();
  return true;
}

/** Pantalla amable si algo falla al cargar una sección (en lugar del error técnico en inglés). */
function ErrorDeCarga() {
  const err = useRouteError() as { message?: string } | undefined;
  const msg = String(err?.message ?? '');
  if (/dynamically imported module|Importing a module script failed|Failed to fetch|error loading dynamically/i.test(msg) && recargarUnaVez()) return null;
  return (
    <div style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24, textAlign: 'center', fontFamily: 'system-ui, sans-serif', color: '#24272b' }}>
      <p style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>No pudimos cargar esta página</p>
      <p style={{ margin: 0, color: '#5b6168' }}>Puede ser un problema momentáneo de conexión.</p>
      <button onClick={() => location.reload()} style={{ border: 0, borderRadius: 999, padding: '12px 24px', background: '#e86a2a', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Volver a intentar</button>
    </div>
  );
}

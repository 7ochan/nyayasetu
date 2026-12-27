import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router';
import { Layout, ScrollManager } from './components/Layout';
import { Loading } from './components/ui';
import { About } from './pages/About';
import { Contact } from './pages/Contact';
import { Directory } from './pages/Directory';
import { Faqs } from './pages/Faqs';
import { Home } from './pages/Home';
import { NotFound } from './pages/NotFound';
import { RequestAssistance } from './pages/RequestAssistance';
import { ResourceDetail, Resources } from './pages/Resources';
import { RightDetail, Rights } from './pages/Rights';

// Visitors never need the admin code, so it loads only when opened.
const Admin = lazy(() => import('./pages/admin/Admin'));

export function App() {
  return (
    <>
      <ScrollManager />
      <Routes>
        <Route path="/admin/*" element={<Suspense fallback={<div className="shell"><Loading /></div>}><Admin /></Suspense>} />
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="find-legal-aid" element={<Directory />} />
          <Route path="know-your-rights" element={<Rights />} />
          <Route path="know-your-rights/:slug" element={<RightDetail />} />
          <Route path="resources" element={<Resources />} />
          <Route path="resources/:slug" element={<ResourceDetail />} />
          <Route path="faqs" element={<Faqs />} />
          <Route path="contact" element={<Contact />} />
          <Route path="request-assistance" element={<RequestAssistance />} />
          <Route path="about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}

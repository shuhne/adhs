import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useSessionStore } from './session/store';
import { DisclaimerGate } from './components/DisclaimerGate';
import { Home } from './routes/Home';
import { SessionSetup } from './routes/SessionSetup';
import { Runner } from './routes/Runner';
import { Results } from './routes/Results';

export default function App() {
  const loadAll = useSessionStore((s) => s.loadAll);
  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  return (
    <div className="min-h-screen bg-gradient-to-tr from-slate-50 via-blue-50/60 to-slate-100 text-slate-800 font-sans">
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <DisclaimerGate>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/setup" element={<SessionSetup />} />
            <Route path="/run/:instrumentId" element={<Runner />} />
            <Route path="/results/:instrumentId" element={<Results />} />
          </Routes>
        </DisclaimerGate>
      </main>
    </div>
  );
}

/**
 * Mirror AI — App Root
 * Wires AuthProvider around the Router so every screen has auth context.
 */

import { AuthProvider } from './contexts/AuthContext';
import { DemoDataProvider } from './contexts/DemoDataContext';
import Router from './router';

export default function App() {
  return (
    <AuthProvider>
      <DemoDataProvider>
        <Router />
      </DemoDataProvider>
    </AuthProvider>
  );
}

import App from './App';
import { initializeData } from './services/initialize';

let startupError;
try { initializeData(); } catch (error) { startupError = error; }

export default function Startup() {
  if (startupError) throw startupError;
  return <App />;
}

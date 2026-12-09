// Browser entry: zod setup first, then styles, then mount.
import './config/zod';
import '@fontsource-variable/bricolage-grotesque/wght.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles/tokens.css';
import './styles/base.css';
import './styles/shell.css';
import './styles/form.css';
import './styles/stage.css';
import './styles/plan.css';
import './styles/info.css';
import './styles/landing.css';
import './styles/landing-hero.css';
import './styles/landing-demo.css';
import './styles/shell-experience.css';
import './styles/dashboard.css';
import './styles/dashboard-panels.css';
import './styles/event-library.css';
import './styles/timeline.css';
import './styles/finance.css';
import './styles/checklist-tools.css';
import './styles/vendors.css';
import './styles/reviews.css';
import './styles/reports-settings.css';
import './styles/landing-experience.css';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import './lib/boot'

// No <StrictMode>: its development-only double mount unmounts the React root that drei's <Html> uses for
// the monitor screen, leaving the screen blank.
createRoot(document.getElementById('root')!).render(<App />)

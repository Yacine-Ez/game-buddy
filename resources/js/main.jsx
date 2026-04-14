import { createRoot } from 'react-dom/client';
import './bootstrap';
import '../css/app.css';
import AppRoot from './AppRoot.jsx';

createRoot(document.getElementById('app')).render(<AppRoot />);

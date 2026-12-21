import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource/cinzel/700.css';
import '@fontsource/cinzel/900.css';
import '@fontsource/cinzel-decorative/700.css';
import '@fontsource/cinzel-decorative/900.css';
import '@fontsource/dm-sans/400.css';
import '@fontsource/dm-sans/500.css';
import '@fontsource/dm-sans/700.css';
import '@fontsource/silkscreen/400.css';
import '@fontsource/silkscreen/700.css';
import '@fontsource/eb-garamond/400-italic.css';
import '@fontsource/noto-serif-devanagari/500.css';
import './styles/global.css';
import './styles/tones.css';
import './styles/hero.css';
import './styles/cursor.css';
import './gateway/gateway.css';
import './styles/unified.css';
import './styles/sections.css';
import App from './App.jsx';
// colour flow last, so it sits above every component's own styles
import './styles/flow.css';
import './styles/elements.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

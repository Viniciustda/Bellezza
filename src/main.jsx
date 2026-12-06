/**
 * @file main.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Entry point: loads the fonts and styles, registers the offline worker and starts the app.
 */

import { render } from 'preact';
import { registerSW } from 'virtual:pwa-register';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/pinyon-script/400.css';
import './styles/app.css';
import './styles/desktop.css';
import { App } from './app.jsx';

registerSW({ immediate: true });
render(<App />, document.getElementById('app'));

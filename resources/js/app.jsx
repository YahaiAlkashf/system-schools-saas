import '../css/app.css';
import './bootstrap';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { ThemeProvider } from './Context/ThemeContext';
import { ConfirmProvider } from './Context/ConfirmContext';

const appName = import.meta.env.VITE_APP_NAME || 'منصة مدرستي';

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.jsx`,
            import.meta.glob('./Pages/**/*.jsx'),
        ),
    setup({ el, App, props }) {
        createRoot(el).render(
            <ThemeProvider>
                <ConfirmProvider>
                    <App {...props} />
                </ConfirmProvider>
            </ThemeProvider>
        );
    },
    progress: { color: '#3b82f6' },
});
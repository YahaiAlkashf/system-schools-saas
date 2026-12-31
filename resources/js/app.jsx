import '../css/app.css';
import './bootstrap';

import { createInertiaApp, router } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, applySchoolBrandColor } from './Context/ThemeContext';
import { ConfirmProvider } from './Context/ConfirmContext';

const appName = import.meta.env.VITE_APP_NAME || 'منصة مدراك';

router.on('success', (event) => {
    const color = event?.detail?.page?.props?.auth?.branding?.brand_color;
    if (color) {
        applySchoolBrandColor(color);
    }
});

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.jsx`,
            import.meta.glob('./Pages/**/*.jsx'),
        ),
    setup({ el, App, props }) {
        const initialBrand = props?.initialPage?.props?.auth?.branding?.brand_color || '#1B5E4B';
        applySchoolBrandColor(initialBrand);

        createRoot(el).render(
            <ThemeProvider initialBrandColor={initialBrand}>
                <ConfirmProvider>
                    <App {...props} />
                </ConfirmProvider>
            </ThemeProvider>
        );
    },
    progress: { color: 'var(--midrak-brand, #1B5E4B)' },
});

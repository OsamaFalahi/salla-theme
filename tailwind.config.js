module.exports = {
    important: false,
    content: [
        'src/views/**/*.twig',
        'src/assets/js/**/*.js',
    ],
    darkMode: 'class',
    theme: {
        container: {
            center: true,
            padding: {DEFAULT: '14px', md: '24px'},
            screens: {sm: '640px', md: '768px', lg: '1024px', xl: '1280px', '2xl': '1280px'},
        },
        fontFamily: {
            sans: ['var(--lp-font-body)', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
            primary: 'var(--lp-font-body)',
            heading: 'var(--lp-font-head)',
        },
        extend: {
            colors: {
                primary: 'var(--color-primary)',
                'primary-d': 'var(--color-primary-dark)',
                'primary-l': 'var(--color-primary-light)',
                'primary-dark': 'var(--color-primary-dark)',
                'primary-reverse': 'var(--color-primary-reverse)',
                brand: 'var(--lp-green)',
                'brand-dark': 'var(--lp-green-d)',
                accent: 'var(--lp-gold)',
                cream: 'var(--lp-bg)',
                ink: 'var(--lp-ink)',
                danger: '#AE0A0A',
                dark: '#1D1F1F',
            },
            borderRadius: {
                lp: 'var(--lp-radius)',
                'lp-sm': 'var(--lp-radius-sm)',
                'lp-lg': 'var(--lp-radius-lg)',
            },
            boxShadow: {
                lp: 'var(--lp-shadow)',
            },
            screens: {
                xs: '480px',
            },
        },
    },
    corePlugins: {
        outline: false,
    },
    plugins: [
        require('@tailwindcss/forms'),
    ],
};

/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ['./index.html', './js/**/*.js'],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
                display: ['Space Grotesk', 'system-ui', 'sans-serif'],
            },
            colors: {
                leafBg: '#070A12',
                scrollBg: 'rgba(13, 18, 32, 0.94)',
                chakra: '#F97316',
                chidori: '#22D3EE',
                uchiha: '#A855F7',
            },
        },
    },
    plugins: [],
};

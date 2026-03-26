import type { Config } from 'tailwindcss';

const config: Config = {
    darkMode: 'class',
    content: ['./app/**/*.{js,ts,jsx,tsx}'],
    theme: {
        extend: {
            colors: {
                dune: '#ffffff',
                atlas: '#000000',
                saffron: '#000000',
                cedar: '#000000'
            }
        }
    },
    plugins: []
};

export default config;

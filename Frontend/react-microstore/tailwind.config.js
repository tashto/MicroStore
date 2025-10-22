/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}", // This scans all files in the src folder
    ],
    theme: {
        extend: {
            fontFamily: {
                // Adds a custom 'font-serif' class
                'serif': ['"Georgia"', 'serif'],
                'sans': ['"Inter"', 'system-ui', 'sans-serif']
            }
        },
    },
    plugins: [],
}

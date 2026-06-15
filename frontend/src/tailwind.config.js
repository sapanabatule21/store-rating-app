export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
    "./src/pages/**/*.{js,jsx}",  // ✅ ADD THIS
    "./src/components/**/*.{js,jsx}", // ✅ ADD THIS
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
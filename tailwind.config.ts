import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-primary': '#1D9BF0',
        'brand-secondary': '#8B5CF6',
  // Updated to a blue tone for the global app background
  'dark-bg': '#1E3A8A',
        'dark-card': '#192734',
        'dark-border': '#38444D',
        'dark-text': '#F7F9F9',
        'dark-text-secondary': '#8899A6',
      },
    },
  },
  plugins: [],
};
export default config;

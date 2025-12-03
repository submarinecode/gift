import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './pages/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        present: {
          orange: '#CC5500',
          yellow: '#FFD700',
          cream: '#FFF1D6',
        },
      },
      boxShadow: {
        aero: '0 10px 30px rgba(255, 200, 120, 0.25), inset 0 1px 2px rgba(255,255,255,0.6)',
      },
      backgroundImage: {
        aero: 'radial-gradient(1000px 400px at 10% -10%, rgba(255,215,0,0.15), transparent), radial-gradient(800px 400px at 90% 110%, rgba(204,85,0,0.15), transparent), linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0))',
      },
    },
  },
  plugins: [],
}

export default config


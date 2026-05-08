/** @type {import('tailwindcss').Config} */
module.exports = {
	darkMode: ['class'],
	content: [
		'./pages/**/*.{js,jsx}',
		'./components/**/*.{js,jsx}',
		'./app/**/*.{js,jsx}',
		'./src/**/*.{js,jsx}',
	],
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px',
			},
		},
		extend: {
			colors: {
				border: '#E2E8F0',
				input: '#E2E8F0',
				ring: '#3B82F6',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					DEFAULT: '#0F172A',
					foreground: '#FFFFFF',
				},
				secondary: {
					DEFAULT: '#3B82F6',
					foreground: '#FFFFFF',
				},
        accent: {
          DEFAULT: '#1E40AF',
          foreground: '#FFFFFF',
        },
				destructive: {
					DEFAULT: '#EF4444',
					foreground: '#FFFFFF',
				},
				muted: {
					DEFAULT: '#F8FAFC',
					foreground: '#64748B',
				},
        success: '#10B981',
        warning: '#F59E0B',
        info: '#3B82F6',
        lightBg: '#F8FAFC',
        textDark: '#1E293B',
        textLight: '#64748B',
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)',
			},
			keyframes: {
				'accordion-down': {
					from: { height: 0 },
					to: { height: 'var(--radix-accordion-content-height)' },
				},
				'accordion-up': {
					from: { height: 'var(--radix-accordion-content-height)' },
					to: { height: 0 },
				},
        shake: {
          '10%, 90%': { transform: 'translate3d(-1px, 0, 0)' },
          '20%, 80%': { transform: 'translate3d(2px, 0, 0)' },
          '30%, 50%, 70%': { transform: 'translate3d(-4px, 0, 0)' },
          '40%, 60%': { transform: 'translate3d(4px, 0, 0)' },
        }
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
        'shake': 'shake 0.4s cubic-bezier(.36,.07,.19,.97) both',
			},
		},
	},
	plugins: [require('tailwindcss-animate')],
};
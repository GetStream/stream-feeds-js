import type { Config } from 'tailwindcss';

export default {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {},
  },
  // daisyui ships no type declarations, so `import` would fail the typecheck.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  plugins: [require('daisyui')],
} satisfies Config;

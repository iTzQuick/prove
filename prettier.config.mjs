/** @type {import("prettier").Config} */
const config = {
  printWidth: 100,
  plugins: ["prettier-plugin-tailwindcss"],
  // Tailwind v4: il plugin legge i token da questo foglio di stile per ordinare le classi.
  tailwindStylesheet: "./src/app/globals.css",
  tailwindFunctions: ["cn", "clsx"],
};

export default config;

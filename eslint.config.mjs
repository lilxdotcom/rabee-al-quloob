import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTs,
  {
    // Admin panels and auth state load asynchronous data on mount; React 19's
    // set-state-in-effect rule flags these standard async fetch patterns.
    rules: { "react-hooks/set-state-in-effect": "off" },
  },
  { ignores: [".next/**", "node_modules/**"] },
];

export default config;

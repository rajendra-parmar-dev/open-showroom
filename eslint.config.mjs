import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // React Three Fiber mutates Three.js objects (materials, the scene, controls)
    // inside useFrame and effects by design; those objects live outside React state.
    files: ["src/components/three/**"],
    rules: { "react-hooks/immutability": "off" },
  },
  globalIgnores(["playwright-report/**", "test-results/**", "public/draco/**"]),
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;

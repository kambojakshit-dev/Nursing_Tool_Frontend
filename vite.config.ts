import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  // server: {
  //   proxy: {
  //     "/api": {
  //       target: "https://meanstack.smartdatainc.com:8104", // backend server
  //       changeOrigin: true,
  //       secure: false,
  //     },
  //   },
  // },
});

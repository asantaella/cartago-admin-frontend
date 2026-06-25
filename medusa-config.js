/** @type {import('@medusajs/medusa').ConfigModule} */
module.exports = {
  projectConfig: {
    // Minimal config required by medusa-core-utils getConfigFile.
    // The real backend runs elsewhere; this file is only used to build the admin UI.
    database_url: process.env.DATABASE_URL || "postgres://localhost/medusa-store",
    redis_url: process.env.REDIS_URL || "redis://localhost:6379",
    jwt_secret: process.env.JWT_SECRET || "dummy-jwt-secret",
    cookie_secret: process.env.COOKIE_SECRET || "dummy-cookie-secret",
  },
  plugins: [
    {
      resolve: "@medusajs/admin",
      /** @type {import('@medusajs/admin').PluginOptions} */
      options: {
        serve: false,
        backend: process.env.MEDUSA_ADMIN_BACKEND_URL || "http://localhost:9000",
        path: "/",
        outDir: "dist",
      },
    },
  ],
}

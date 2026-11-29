import { postgresAdapter } from "@payloadcms/db-postgres";
import { en } from "@payloadcms/translations/languages/en";
import { pl } from "@payloadcms/translations/languages/pl";
import path from "node:path";
import { buildConfig } from "payload";
import { openapi } from "payload-oapi";

import packageJson from "../package.json";
import { loadConfig } from "./server/config/lib/load-config";
import { payloadCollections } from "./server/payload/vars/collections";

const { config } = await loadConfig();

export default buildConfig({
  admin: {
    importMap: {
      // Disable automatic import map generation
      autoGenerate: false,

      // Change default import map location
      importMapFile: path.resolve("src/server/payload/vars/import-map/main.ts"),
    },

    meta: {
      // Use app name in page titles
      titleSuffix: `• ${packageJson.name}`,
    },
  },

  collections: payloadCollections,

  db: postgresAdapter({
    // Change default migrations directory
    migrationDir: path.resolve("src/server/payload/migrations"),

    pool: {
      database: "database",
      host: config.zircon.sql.host,
      password: config.zircon.sql.password,
      port: config.zircon.sql.port,
      user: "user",
    },
  }),

  graphQL: {
    // Disable GraphQL API
    disable: true,
  },

  i18n: {
    // Enable English and Polish in admin panel
    supportedLanguages: {
      en: en,
      pl: pl,
    },
  },

  plugins: [
    // Serve OpenAPI specification
    openapi({
      filters: {
        // Exclude users from the specification
        excludeCollections: ["users"],

        // Exclude internal Payload collections from the specification
        hideInternalCollections: true,
      },

      metadata: {
        title: packageJson.name,
        version: packageJson.version,
      },

      // Use OpenAPI 3.1 instead of default 3.0
      openapiVersion: "3.1",
    }),
  ],

  routes: {
    // Serve admin panel at root
    admin: "/",
  },

  // Use secret for signing and encryption
  secret: config.secret,

  typescript: {
    // Disable automatic types generation
    autoGenerate: false,

    // Change default types location
    outputFile: path.resolve("src/server/payload/types.ts"),
  },
});

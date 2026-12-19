import { postgresAdapter } from "@payloadcms/db-postgres";
import {
  BlockquoteFeature,
  BlocksFeature,
  BoldFeature,
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineToolbarFeature,
  ItalicFeature,
  lexicalEditor,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  StrikethroughFeature,
  UnderlineFeature,
  UnorderedListFeature,
  UploadFeature,
} from "@payloadcms/richtext-lexical";
import { s3Storage } from "@payloadcms/storage-s3";
import { mapValues } from "es-toolkit/object";
import path from "node:path";
import { APIError, buildConfig } from "payload";
import { openapi } from "payload-oapi";
import sharp from "sharp";

import packageJson from "../package.json";
import { createUrl } from "./common/generic/lib/create-url";
import { commonLocalizationConstants } from "./common/localization/constants";
import { loadConfig } from "./server/config/lib/load-config";
import { specificationModifier } from "./server/payload/lib/openapi/specification-modifier";
import { remoteFields } from "./server/payload/lib/plugins/remote-fields";
import { selfFetch } from "./server/payload/lib/plugins/self-fetch";
import { payloadBlocks } from "./server/payload/vars/blocks";
import { payloadCollections } from "./server/payload/vars/collections";
import { payloadGlobals } from "./server/payload/vars/globals";
import { state } from "./server/state/vars/state";

const { config } = await loadConfig();

export default buildConfig({
  admin: {
    // Show profile pictures of users
    avatar: {
      Component: "/src/client/payload/components/avatar#Avatar",
    },

    // Format dates according to the language
    dateFormat: "PPP, p",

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

    routes: {
      // Change default logout route
      logout: "/auth/logout",
    },
  },

  collections: payloadCollections,

  db: postgresAdapter({
    // Use unguessable time-ordered UUIDs as IDs
    idType: "uuidv7",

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

  // Use rich text editor with selected features
  editor: lexicalEditor({
    features: [
      // Show toolbar above editor
      FixedToolbarFeature(),

      // Show toolbar next to selected text
      InlineToolbarFeature(),

      ParagraphFeature(),

      HeadingFeature({
        // Leave top-level heading for page titles
        enabledHeadingSizes: ["h2", "h3", "h4"],
      }),

      BoldFeature(),
      ItalicFeature(),
      UnderlineFeature(),
      StrikethroughFeature(),
      UnorderedListFeature(),
      OrderedListFeature(),
      BlockquoteFeature(),
      HorizontalRuleFeature(),

      LinkFeature({
        // Allow internal links only to selected collections
        enabledCollections: [
          "albums",
          "articles",
          "members",
          "recordings",
          "shows",
        ],
      }),

      UploadFeature({
        collections: {
          images: {
            // Allow adding captions to images
            fields: [
              {
                label: {
                  en: "Caption",
                  pl: "Podpis",
                },

                name: "caption",
                type: "text",
              },
            ],
          },
        },

        // Allow uploads only from selected collections
        enabledCollections: ["images"],
      }),

      BlocksFeature({
        // Allow inserting selected blocks
        blocks: payloadBlocks,
      }),
    ],
  }),

  globals: payloadGlobals,

  graphQL: {
    // Disable GraphQL API
    disable: true,
  },

  i18n: {
    // Use default language when no supported language is requested
    fallbackLanguage: config.localization.locales.default,

    // Enable supported languages in admin panel
    supportedLanguages: mapValues(
      commonLocalizationConstants.locales.data,
      (data) => data.payload,
    ),

    // Fix Polish translations that leave out or misspell placeholders
    translations: {
      pl: {
        general: {
          filterWhere: "Filtruj kolekcję „{{label}}”, gdzie",
          searchBy: "Szukaj według pola „{{label}}”",
          titleRestored: "Pomyślnie przywrócono {{label}} {{title}}",
        },

        version: {
          noRowsSelected: "Nie wybrano {{label}}",
        },
      },
    },
  },

  plugins: [
    // Load titles and leads of shows on every read and hide shows that can't be found
    remoteFields({
      collection: "shows",
      fields: ["lead", "title"],

      load: async () => {
        const { data: showsListData } =
          await state.current.apis.beaver.showsList({
            query: { limit: JSON.stringify(null) },
          });

        if (showsListData === undefined)
          throw new APIError("Failed to load shows.");

        const documents = Object.fromEntries(
          showsListData.shows.map((show) => [
            show.id,
            { lead: show.description ?? null, title: show.title },
          ]),
        );

        return { documents: documents };
      },

      // Filter by slugs in joins, where Payload fails to filter by identifiers
      unique: "slug",
    }),

    // Allow downloading stored files from the app itself
    selfFetch({ urls: config.urls.public }),

    // Serve OpenAPI specification
    openapi({
      // Correct the generated specification
      adjustGeneratedSpec: specificationModifier(),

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

    // Store uploaded files in S3 storage
    s3Storage({
      bucket: "default",

      // Store files of every upload collection under its own prefix
      collections: Object.fromEntries(
        payloadCollections
          .filter((collection) => "upload" in collection)
          .map(({ slug }) => [slug, { prefix: slug }]),
      ),

      config: {
        credentials: {
          accessKeyId: config.jade.s3.user,
          secretAccessKey: config.jade.s3.password,
        },

        endpoint: createUrl({
          host: config.jade.s3.host,
          port: config.jade.s3.port,
          scheme: config.jade.s3.secure ? "https" : "http",
        }).url,

        // Use bucket name in path instead of subdomain
        forcePathStyle: true,

        // Use default region
        region: "us-east-1",
      },
    }),
  ],

  routes: {
    // Serve admin panel at root
    admin: "/",
  },

  // Use secret for signing and encryption
  secret: config.secret,

  // Use sharp for image processing
  sharp: sharp,

  typescript: {
    // Disable automatic types generation
    autoGenerate: false,

    // Change default types location
    outputFile: path.resolve("src/server/payload/types.ts"),
  },

  upload: {
    limits: {
      // Limit size of each uploaded file
      fileSize: config.uploads.limit,
    },

    // Limit size of whole requests
    requestSizeLimit: config.uploads.limit,
  },
});

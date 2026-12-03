import type { GlobalConfig } from "payload";

import { urlField } from "../../../../lib/fields/url-field";

export const settings = {
  access: {
    // Allow reading without authentication
    read: () => true,
  },

  fields: [
    {
      tabs: [
        {
          fields: [
            {
              admin: {
                components: {
                  // Use profile names as row titles
                  RowLabel: {
                    clientProps: { title: "name" },
                    path: "/src/client/payload/components/title-row-label#TitleRowLabel",
                  },
                },
              },

              fields: [
                {
                  label: {
                    en: "Name",
                    pl: "Nazwa",
                  },

                  name: "name",
                  required: true,
                  type: "text",
                },

                {
                  label: {
                    en: "Icon",
                    pl: "Ikona",
                  },

                  name: "icon",
                  relationTo: "images",
                  required: true,
                  type: "upload",
                },

                urlField({
                  label: { en: "Link", pl: "Link" },
                  name: "url",
                  required: true,
                }),
              ],

              // Hide label already shown in the tab
              label: false,

              labels: {
                plural: {
                  en: "Profiles",
                  pl: "Profile",
                },

                singular: {
                  en: "Profile",
                  pl: "Profil",
                },
              },

              name: "socials",
              type: "array",
            },
          ],

          label: {
            en: "Social media",
            pl: "Media społecznościowe",
          },
        },

        {
          fields: [
            {
              admin: {
                components: {
                  // Use partner names as row titles
                  RowLabel: {
                    clientProps: { title: "name" },
                    path: "/src/client/payload/components/title-row-label#TitleRowLabel",
                  },
                },
              },

              fields: [
                {
                  label: {
                    en: "Name",
                    pl: "Nazwa",
                  },

                  name: "name",
                  required: true,
                  type: "text",
                },

                {
                  label: {
                    en: "Logo",
                    pl: "Logo",
                  },

                  name: "logo",
                  relationTo: "images",
                  required: true,
                  type: "upload",
                },

                urlField({ label: { en: "Link", pl: "Link" }, name: "url" }),
              ],

              // Hide label already shown in the tab
              label: false,

              labels: {
                plural: {
                  en: "Partners",
                  pl: "Partnerzy",
                },

                singular: {
                  en: "Partner",
                  pl: "Partner",
                },
              },

              name: "partners",
              type: "array",
            },
          ],

          label: {
            en: "Partners",
            pl: "Partnerzy",
          },
        },

        {
          fields: [
            {
              admin: {
                components: {
                  // Use email labels as row titles
                  RowLabel: {
                    clientProps: { title: "label" },
                    path: "/src/client/payload/components/title-row-label#TitleRowLabel",
                  },
                },
              },

              fields: [
                {
                  label: {
                    en: "Label",
                    pl: "Etykieta",
                  },

                  name: "label",
                  required: true,
                  type: "text",
                },

                {
                  label: {
                    en: "Email",
                    pl: "E-mail",
                  },

                  name: "email",
                  required: true,
                  type: "email",
                },
              ],

              label: {
                en: "Emails",
                pl: "Adresy e-mail",
              },

              labels: {
                plural: {
                  en: "Emails",
                  pl: "Adresy e-mail",
                },

                singular: {
                  en: "Email",
                  pl: "Adres e-mail",
                },
              },

              name: "emails",
              type: "array",
            },

            {
              admin: {
                components: {
                  // Use address labels as row titles
                  RowLabel: {
                    clientProps: { title: "label" },
                    path: "/src/client/payload/components/title-row-label#TitleRowLabel",
                  },
                },
              },

              fields: [
                {
                  label: {
                    en: "Label",
                    pl: "Etykieta",
                  },

                  name: "label",
                  required: true,
                  type: "text",
                },

                {
                  label: {
                    en: "Street and number",
                    pl: "Ulica i numer",
                  },

                  name: "street",
                  required: true,
                  type: "text",
                },

                {
                  label: {
                    en: "Additional details",
                    pl: "Dodatkowe informacje",
                  },

                  name: "details",
                  type: "text",
                },

                {
                  label: {
                    en: "Postal code",
                    pl: "Kod pocztowy",
                  },

                  name: "postalCode",
                  required: true,
                  type: "text",
                },

                {
                  label: {
                    en: "City",
                    pl: "Miasto",
                  },

                  name: "city",
                  required: true,
                  type: "text",
                },

                {
                  label: {
                    en: "Country",
                    pl: "Kraj",
                  },

                  name: "country",
                  required: true,
                  type: "text",
                },
              ],

              label: {
                en: "Addresses",
                pl: "Adresy",
              },

              labels: {
                plural: {
                  en: "Addresses",
                  pl: "Adresy",
                },

                singular: {
                  en: "Address",
                  pl: "Adres",
                },
              },

              name: "addresses",
              type: "array",
            },
          ],

          label: {
            en: "Contact",
            pl: "Kontakt",
          },

          name: "contact",
        },
      ],

      type: "tabs",
    },
  ],

  label: {
    en: "Site settings",
    pl: "Ustawienia strony",
  },

  slug: "settings",
} satisfies GlobalConfig;

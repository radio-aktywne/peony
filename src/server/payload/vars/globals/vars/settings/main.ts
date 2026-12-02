import type { GlobalConfig } from "payload";

import { urlField } from "../../../../fields/url";
import { validateRequiredWithSiblings } from "./utils";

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
              fields: [
                {
                  admin: {
                    components: {
                      // Mark as required once any part of the address is filled
                      Label:
                        "/src/client/payload/components/required-with-siblings-label#RequiredWithSiblingsLabel",
                    },
                  },

                  label: {
                    en: "Street and number",
                    pl: "Ulica i numer",
                  },

                  name: "street",
                  type: "text",

                  // Require once any part of the address is filled
                  validate: validateRequiredWithSiblings,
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
                  admin: {
                    components: {
                      // Mark as required once any part of the address is filled
                      Label:
                        "/src/client/payload/components/required-with-siblings-label#RequiredWithSiblingsLabel",
                    },
                  },

                  label: {
                    en: "Postal code",
                    pl: "Kod pocztowy",
                  },

                  name: "postalCode",
                  type: "text",

                  // Require once any part of the address is filled
                  validate: validateRequiredWithSiblings,
                },

                {
                  admin: {
                    components: {
                      // Mark as required once any part of the address is filled
                      Label:
                        "/src/client/payload/components/required-with-siblings-label#RequiredWithSiblingsLabel",
                    },
                  },

                  label: {
                    en: "City",
                    pl: "Miasto",
                  },

                  name: "city",
                  type: "text",

                  // Require once any part of the address is filled
                  validate: validateRequiredWithSiblings,
                },

                {
                  admin: {
                    components: {
                      // Mark as required once any part of the address is filled
                      Label:
                        "/src/client/payload/components/required-with-siblings-label#RequiredWithSiblingsLabel",
                    },
                  },

                  label: {
                    en: "Country",
                    pl: "Kraj",
                  },

                  name: "country",
                  type: "text",

                  // Require once any part of the address is filled
                  validate: validateRequiredWithSiblings,
                },
              ],

              label: {
                en: "Address",
                pl: "Adres",
              },

              name: "address",
              type: "group",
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

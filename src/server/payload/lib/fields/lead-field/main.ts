import type { LeadFieldInput, LeadFieldOutput } from "./types";

export function leadField({}: LeadFieldInput = {}): LeadFieldOutput {
  return {
    admin: {
      description: {
        en: "A short summary of the content",
        pl: "Krótkie podsumowanie treści",
      },
    },

    label: {
      en: "Lead",
      pl: "Wstęp",
    },

    name: "lead",
    required: true,
    type: "textarea",
  };
}

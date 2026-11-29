import "@payloadcms/next/css";
import { RootLayout } from "@payloadcms/next/layouts";
import { connection } from "next/server";

import type { LayoutInput } from "../types";
import type { Keys } from "./types";

import config from "../../payload.config";
import { importMap } from "../../server/payload/vars/import-map";
import { serverFunction } from "./actions";

export default async function PayloadLayout({
  children,
}: LayoutInput<Keys.Path, Keys.Slots>) {
  await connection();

  return (
    <RootLayout
      config={config}
      importMap={importMap}
      serverFunction={serverFunction}
    >
      {children}
    </RootLayout>
  );
}

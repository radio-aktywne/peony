import { createClient as createBeaverClient } from "./common/apis/beaver/client";
import { Sdk as BeaverSDK } from "./common/apis/beaver/sdk";
import { createUrl } from "./common/generic/lib/create-url";
import { loadConfig } from "./server/config/lib/load-config";
import { state } from "./server/state/vars/state";

export async function register() {
  const { config } = await loadConfig();

  const apis = {
    beaver: new BeaverSDK({
      client: createBeaverClient({
        baseUrl: createUrl({
          host: config.apis.beaver.host,
          path: config.apis.beaver.path,
          port: config.apis.beaver.port,
          scheme: config.apis.beaver.scheme,
        }).url,

        // Allow streamed request bodies
        // @ts-expect-error The DOM types don't have this option yet
        duplex: "half",
      }),
    }),
  };

  state.current = {
    apis: apis,
    config: config,
  };

  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { initialize } = await import("./server/payload/lib/initialize");
    await initialize();
  }
}

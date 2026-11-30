import { loadConfig } from "./server/config/lib/load-config";
import { state } from "./server/state/vars/state";

export async function register() {
  const { config } = await loadConfig();

  state.current = {
    config: config,
  };

  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { initialize } = await import("./server/payload/lib/initialize");
    await initialize();
  }
}

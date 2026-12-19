import "server-only";

import type { Sdk as BeaverSDK } from "../../common/apis/beaver/sdk";
import type { Config } from "../config/types";

export type APIs = {
  beaver: BeaverSDK;
};

export type State = {
  apis: APIs;
  config: Config;
};

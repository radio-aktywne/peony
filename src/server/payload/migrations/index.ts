import * as migration_0000_squashed from "./0000_squashed";

export const migrations = [
  {
    up: migration_0000_squashed.up,
    down: migration_0000_squashed.down,
    name: "0000_squashed",
  },
];

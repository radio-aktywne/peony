import * as migration_0000_squashed from "./0000_squashed";
import * as migration_0001_members from "./0001_members";
import * as migration_0002_shows from "./0002_shows";

export const migrations = [
  {
    up: migration_0000_squashed.up,
    down: migration_0000_squashed.down,
    name: "0000_squashed",
  },
  {
    up: migration_0001_members.up,
    down: migration_0001_members.down,
    name: "0001_members",
  },
  {
    up: migration_0002_shows.up,
    down: migration_0002_shows.down,
    name: "0002_shows",
  },
];

import * as migration_0000_squashed from "./0000_squashed";
import * as migration_0001_members from "./0001_members";
import * as migration_0002_shows from "./0002_shows";
import * as migration_0003_globals from "./0003_globals";
import * as migration_0004_authors from "./0004_authors";
import * as migration_0005_albums from "./0005_albums";
import * as migration_0006_addresses from "./0006_addresses";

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
  {
    up: migration_0003_globals.up,
    down: migration_0003_globals.down,
    name: "0003_globals",
  },
  {
    up: migration_0004_authors.up,
    down: migration_0004_authors.down,
    name: "0004_authors",
  },
  {
    up: migration_0005_albums.up,
    down: migration_0005_albums.down,
    name: "0005_albums",
  },
  {
    up: migration_0006_addresses.up,
    down: migration_0006_addresses.down,
    name: "0006_addresses",
  },
];

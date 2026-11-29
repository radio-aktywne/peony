---
slug: /config
title: Configuration
---

## Environment variables

You can configure the app at runtime using various environment variables:

- `PEONY__SECRET` -
  secret for signing and encryption
  (default: `XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX`)
- `PEONY__SERVER__HOST` -
  host to run the server on
  (default: `0.0.0.0`)
- `PEONY__SERVER__PORT` -
  port to run the server on
  (default: `40000`)
- `PEONY__ZIRCON__SQL__HOST` -
  host of the SQL API of the zircon database
  (default: `localhost`)
- `PEONY__ZIRCON__SQL__PASSWORD` -
  password to authenticate with the SQL API of the zircon database
  (default: `password`)
- `PEONY__ZIRCON__SQL__PORT` -
  port of the SQL API of the zircon database
  (default: `40020`)

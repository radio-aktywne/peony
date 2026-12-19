---
slug: /config
title: Configuration
---

## Environment variables

You can configure the app at runtime using various environment variables:

- `PEONY__APIS__BEAVER__HOST` -
  host of the beaver API
  (default: `localhost`)
- `PEONY__APIS__BEAVER__PATH` -
  path of the beaver API
  (default: ``)
- `PEONY__APIS__BEAVER__PORT` -
  port of the beaver API
  (default: `10500`)
- `PEONY__APIS__BEAVER__SCHEME` -
  scheme of the beaver API
  (default: `http`)
- `PEONY__DEBUG` -
  enable debug mode
  (default: `true`)
- `PEONY__IDENTITY__USERS__DEBUG__ID` -
  identifier of the debug user
  (default: `debug`)
- `PEONY__IDENTITY__USERS__DEBUG__TRAITS__LOCALES__PREFERRED` -
  preferred locale of the debug user
  (default: ``)
- `PEONY__IDENTITY__USERS__DEBUG__TRAITS__NAMES__DISPLAY` -
  display name of the debug user
  (default: `Debug User`)
- `PEONY__IDENTITY__USERS__DEBUG__TRAITS__PICTURES__PROFILE__URL` -
  profile picture URL of the debug user
  (default: ``)
- `PEONY__JADE__S3__HOST` -
  host of the S3 API of the jade database
  (default: `localhost`)
- `PEONY__JADE__S3__PASSWORD` -
  password to authenticate with the S3 API of the jade database
  (default: `password`)
- `PEONY__JADE__S3__PORT` -
  port of the S3 API of the jade database
  (default: `40010`)
- `PEONY__JADE__S3__SECURE` -
  whether to use secure connections for the S3 API of the jade database
  (default: `false`)
- `PEONY__JADE__S3__USER` -
  user to authenticate with the S3 API of the jade database
  (default: `readwrite`)
- `PEONY__LOCALIZATION__LOCALES__DEFAULT` -
  locale to use when neither the user's preferred locale
  nor the locales accepted by the client are supported
  (default: `pl`)
- `PEONY__SECRET` -
  secret for signing and encryption
  (default: `XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX`)
- `PEONY__SERVER__HOST` -
  host to run the server on
  (default: `0.0.0.0`)
- `PEONY__SERVER__PORT` -
  port to run the server on
  (default: `40000`)
- `PEONY__UPLOADS__LIMIT` -
  maximum size of uploaded files in bytes
  (default: `1073741824`)
- `PEONY__URLS__PUBLIC` -
  public URLs as a comma-separated list
  (default: `http://localhost:40000,http://127.0.0.1:40000`)
- `PEONY__ZIRCON__SQL__HOST` -
  host of the SQL API of the zircon database
  (default: `localhost`)
- `PEONY__ZIRCON__SQL__PASSWORD` -
  password to authenticate with the SQL API of the zircon database
  (default: `password`)
- `PEONY__ZIRCON__SQL__PORT` -
  port of the SQL API of the zircon database
  (default: `40020`)

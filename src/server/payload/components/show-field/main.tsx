import { APIError } from "payload";

import type { ShowFieldInput } from "./types";

import { ShowSelect } from "../../../../client/payload/components/show-select";
import { state } from "../../../state/vars/state";

export async function ShowField({
  clientField,
  operation,
  path,
  req,
}: ShowFieldInput) {
  if (operation !== "create") return null;

  const { data: showsListData } = await state.current.apis.beaver.showsList({
    query: {
      limit: JSON.stringify(null),
      order: JSON.stringify({ title: "asc" }),
    },
  });

  if (showsListData === undefined) throw new APIError("Failed to load shows.");

  const { docs } = await req.payload.find({
    collection: "shows",
    depth: 0,
    overrideAccess: true,
    pagination: false,
    req: req,
    select: {},
  });

  const used = new Set(docs.map((doc) => doc.id));

  const options = showsListData.shows
    .filter((show) => !used.has(show.id))
    .map((show) => ({
      label: show.title,
      lead: show.description ?? null,
      value: show.id,
    }));

  return <ShowSelect field={clientField} options={options} path={path} />;
}

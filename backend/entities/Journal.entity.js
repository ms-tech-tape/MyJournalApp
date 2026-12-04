import { defineEntity, p } from "@mikro-orm/core";
import { ObjectId } from "mongodb";

export const JournalEntity = defineEntity({
  name: "Journal",
  collection: "journals",

  properties: {
    _id: p.type(ObjectId).primary(),
    id: p.string().serializedPrimaryKey(),

    title: p.string(),
    content: p.string(),
    mood: p.string(),
    date: p.type(Date),

    clientId: p.string().nullable(),
    user: p.type(ObjectId),

    createdAt: p.type(Date),
    updatedAt: p.type(Date),
  },
});
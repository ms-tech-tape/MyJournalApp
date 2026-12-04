import mongoose from "mongoose";
import { MikroORM } from "@mikro-orm/mongodb";
import { JournalEntity } from "../entities/Journal.entity.js";

let ormInstance = null;

export const getMikroORM = async () => {
  if (ormInstance) {
    return ormInstance;
  }

  if (mongoose.connection.readyState !== 1) {
    throw new Error("MongoDB must be connected before initializing MikroORM.");
  }

  const mongoClient = mongoose.connection.getClient();
  const databaseName = mongoose.connection.db.databaseName;

  ormInstance = await MikroORM.init({
    driverOptions: mongoClient,
    dbName: databaseName,
    entities: [JournalEntity],
  });

  console.log(`MikroORM connected to database: ${databaseName}`);

  return ormInstance;
};

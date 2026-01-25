import { DatabaseSync } from "node:sqlite";

export function dbConnection() {
  const db = new DatabaseSync("./db.sqllite");
  return db;
}

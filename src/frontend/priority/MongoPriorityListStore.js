import { getDatabase } from "../lib/mongodb";
import PriorityList from "./PriorityList";

export default class MongoPriorityListStore {
  async collection() {
    const database = await getDatabase();
    return database.collection("priority_lists");
  }

  async getLatest() {
    const collection = await this.collection();
    const document = await collection.findOne({ _id: "latest" });
    return document ? new PriorityList(document) : null;
  }

  async save(priorityList) {
    const collection = await this.collection();
    const document = priorityList.toDocument();
    await collection.replaceOne(
      { _id: "latest" },
      { _id: "latest", ...document },
      { upsert: true },
    );
    return priorityList;
  }
}

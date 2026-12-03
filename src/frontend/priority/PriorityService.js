import { createAssignmentApi } from "../assignment/createAssignmentApi";
import MongoPriorityListStore from "./MongoPriorityListStore";
import PriorityHandler from "./PriorityHandler";

export default class PriorityService {
  constructor(
    assignmentApi = createAssignmentApi(),
    handler = new PriorityHandler(),
    store = new MongoPriorityListStore(),
  ) {
    this.assignmentApi = assignmentApi;
    this.handler = handler;
    this.store = store;
  }

  async generate(aiAnswer) {
    const assignments = await this.assignmentApi.list();
    const priorityList = this.handler.createList(assignments, aiAnswer);
    return this.store.save(priorityList);
  }

  async getLatest() {
    return this.store.getLatest();
  }
}

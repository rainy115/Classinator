export default class PriorityList {
  constructor({ generatedAt = new Date(), items = [], sourceAssignments = [] } = {}) {
    this.id = "latest";
    this.title = "Generated Assignment Ranking Priority List";
    this.generatedAt = generatedAt instanceof Date ? generatedAt : new Date(generatedAt);
    this.items = items;
    this.sourceAssignments = sourceAssignments;
  }

  toDocument() {
    return {
      title: this.title,
      generatedAt: this.generatedAt,
      items: this.items,
      sourceAssignments: this.sourceAssignments,
    };
  }

  toJSON() {
    return {
      id: this.id,
      ...this.toDocument(),
    };
  }
}

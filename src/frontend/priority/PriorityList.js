export default class PriorityList {
  constructor({ generatedAt = new Date(), items = [] } = {}) {
    this.id = "latest";
    this.title = "Generated Assignment Ranking Priority List";
    this.generatedAt = generatedAt instanceof Date ? generatedAt : new Date(generatedAt);
    this.items = items;
  }

  toDocument() {
    return {
      title: this.title,
      generatedAt: this.generatedAt,
      items: this.items,
    };
  }

  toJSON() {
    return {
      id: this.id,
      ...this.toDocument(),
    };
  }
}

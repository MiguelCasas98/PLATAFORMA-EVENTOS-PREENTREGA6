import { EventsDAO } from "../dao/events.dao.js";

class EventsRepository {
  constructor() {
    this.dao = new EventsDAO();
  }

  async findById(id) {
    return await this.dao.findById(id);
  }

  async create(data) {
    return await this.dao.create(data);
  }

  async update(id, data) {
    return await this.dao.update(id, data);
  }

  async count(query) {
    return await this.dao.count(query);
  }

  async findAll(query, sort, skip, limit) {
    return await this.dao.findAll(query, sort, skip, limit);
  }

  async save(event) {
    return await this.dao.save(event);
  }
}

export default new EventsRepository();
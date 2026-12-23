import EventModel from "../models/Event.js";

export class EventsDAO {
  async findById(id) {
    return await EventModel.findById(id);
  }

  async create(data) {
    return await EventModel.create(data);
  }

  async update(id, data) {
    return await EventModel.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true
    });
  }

  async count(query) {
    return await EventModel.countDocuments(query);
  }

  async findAll(query, sort, skip, limit) {
    return await EventModel.find(query)
      .sort({ [sort]: 1 })
      .skip(skip)
      .limit(limit);
  }

  async save(event) {
    return await event.save();
  }
}
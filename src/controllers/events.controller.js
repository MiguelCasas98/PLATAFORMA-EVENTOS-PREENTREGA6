import EventService from "../services/EventService.js";

class EventsController {
  async getAll(req, res) {
    try {
      const events = await EventService.getAllEvents(req.query);

      res.json({ status: "success", payload: events });
    } catch (error) {
      res.status(error.status || 500).json({
        status: "error",
        error: error.message
      });
    }
  }

  async getById(req, res) {
    try {
      const { id } = req.params;
      const event = await EventService.getEventById(id);

      if (!event) {
        return res.status(404).json({
          status: "error",
          error: "Event not found"
        });
      }

      res.json({ status: "success", payload: event });
    } catch (error) {
      res.status(500).json({
        status: "error",
        error: error.message
      });
    }
  }

  async create(req, res) {
    try {
      const data = {
        ...req.body,
        organizer: req.user.id
      };

      const newEvent = await EventService.createEvent(data);

      res.status(201).json({
        status: "success",
        payload: newEvent
      });
    } catch (error) {
      res.status(error.status || 500).json({
        status: "error",
        error: error.message
      });
    }
  }

  async update(req, res) {
    try {
      const { id } = req.params;
      const data = req.body;
      const event = await EventService.getEventById(id);

      if (!event) {
        return res.status(404).json({
          status: "error",
          message: "Evento no encontrado"
        });
      }

      const updatedEvent = await EventService.updateEvent(
        id,
        data,
        req.user
      );

      res.json({
        status: "success",
        payload: updatedEvent
      });
    } catch (error) {
      res.status(error.status || 500).json({
        status: "error",
        error: error.message
      });
    }
  }

  async updateStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const updatedEvent = await EventService.updateStatus(
        id,
        status,
        req.user
      );

      return res.status(200).json({
        status: "success",
        payload: updatedEvent
      });
    } catch (error) {
      return res.status(error.status || 500).json({
        status: "error",
        error: error.message
      });
    }
  }
}

export default new EventsController();
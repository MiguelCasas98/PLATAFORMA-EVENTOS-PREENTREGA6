import EventsRepository from "../repositories/events.repository.js";

class EventService {
  async getAllEvents(filters = {}) {
    const {
      status,
      category,
      location,
      dateFrom,
      dateTo,
      page = 1,
      limit = 10,
      sort = "date"
    } = filters;

    const query = {};

    if (status) query.status = status;
    if (category) query.category = category;
    if (location) query.location = location;

    if (dateFrom || dateTo) {
      query.date = {};

      if (dateFrom) query.date.$gte = new Date(dateFrom);
      if (dateTo) query.date.$lte = new Date(dateTo);
    }

    const currentPage = Number(page);
    const currentLimit = Number(limit);

    if (
      !Number.isInteger(currentPage) ||
      currentPage < 1 ||
      !Number.isInteger(currentLimit) ||
      currentLimit < 1
    ) {
      const error = new Error("Los parámetros page y limit deben ser enteros mayores que cero");
      error.status = 400;
      throw error;
    }

    const skip = (currentPage - 1) * currentLimit;
    const total = await EventsRepository.count(query);

    const data = await EventsRepository.findAll(
      query,
      sort,
      skip,
      currentLimit
    );

    return {
      data,
      page: currentPage,
      limit: currentLimit,
      total,
      totalPages: Math.ceil(total / currentLimit)
    };
  }

  async getEventById(id) {
    return await EventsRepository.findById(id);
  }

  async createEvent(data) {
    const eventDate = new Date(data.date);

    if (!data.date || Number.isNaN(eventDate.getTime())) {
      const error = new Error("La fecha del evento no es válida");
      error.status = 400;
      throw error;
    }

    if (eventDate <= new Date()) {
      const error = new Error("No se pueden crear eventos con fecha pasada");
      error.status = 400;
      throw error;
    }

    if (data.capacity !== undefined && data.capacity <= 0) {
      const error = new Error("La capacidad debe ser mayor que cero");
      error.status = 400;
      throw error;
    }

    if (data.price !== undefined && data.price < 0) {
      const error = new Error("El precio no puede ser negativo");
      error.status = 400;
      throw error;
    }

    return await EventsRepository.create(data);
  }

  async updateEvent(id, data, user) {
    const event = await EventsRepository.findById(id);

    if (!event) {
      const error = new Error("Evento no encontrado");
      error.status = 404;
      throw error;
    }

    if (
      user.role !== "admin" &&
      event.organizer.toString() !== user.id
    ) {
      const error = new Error("No tenés permisos para modificar este evento");
      error.status = 403;
      throw error;
    }

    if (event.status === "cancelled") {
      const error = new Error("No se puede modificar un evento cancelado");
      error.status = 400;
      throw error;
    }

    if (data.capacity !== undefined && data.capacity <= 0) {
      const error = new Error("La capacidad debe ser mayor que cero");
      error.status = 400;
      throw error;
    }

    if (data.price !== undefined && data.price < 0) {
      const error = new Error("El precio no puede ser negativo");
      error.status = 400;
      throw error;
    }

    if (data.organizer !== undefined) {
      const error = new Error("No se puede modificar el organizador del evento");
      error.status = 400;
      throw error;
    }

    if (data.date !== undefined) {
      const newDate = new Date(data.date);

      if (data.date === null || Number.isNaN(newDate.getTime())) {
        const error = new Error("La fecha del evento no es válida");
        error.status = 400;
        throw error;
      }

      if (newDate <= new Date()) {
        const error = new Error("No se puede actualizar un evento con fecha pasada");
        error.status = 400;
        throw error;
      }
    }

    return await EventsRepository.update(id, data);
  }

  async updateStatus(id, status, user) {
    const event = await EventsRepository.findById(id);

    if (!event) {
      const error = new Error("Evento no encontrado");
      error.status = 404;
      throw error;
    }

    if (
      user.role !== "admin" &&
      event.organizer.toString() !== user.id
    ) {
      const error = new Error("No tenés permisos para modificar este evento");
      error.status = 403;
      throw error;
    }

    if (event.status === "cancelled") {
      const error = new Error("No se puede modificar un evento cancelado");
      error.status = 400;
      throw error;
    }

    if (!["draft", "published", "cancelled", "finished"].includes(status)) {
      const error = new Error("Estado de evento no válido");
      error.status = 400;
      throw error;
    }

    if (
      status === "published" &&
      (event.status === "finished" || event.date <= new Date())
    ) {
      const error = new Error("No se puede publicar un evento finalizado");
      error.status = 400;
      throw error;
    }

    event.status = status;

    return await EventsRepository.save(event);
  }
}

export default new EventService();
const serviceService = require('./service.service');

const getServices = async (req, res, next) => {
  try {
    const services = await serviceService.getAllServices();
    res.status(200).json({ success: true, data: services });
  } catch (error) {
    next(error);
  }
};

const createService = async (req, res, next) => {
  try {
    const service = await serviceService.createService(req.body);
    res.status(201).json({ success: true, data: service });
  } catch (error) {
    next(error);
  }
};

const getService = async (req, res, next) => {
  try {
    const service = await serviceService.getServiceById(req.params.id);
    res.status(200).json({ success: true, data: service });
  } catch (error) {
    if (error.message === 'Service not found') res.status(404);
    next(error);
  }
};

const updateService = async (req, res, next) => {
  try {
    const service = await serviceService.updateService(req.params.id, req.body);
    res.status(200).json({ success: true, data: service });
  } catch (error) {
    if (error.message === 'Service not found') res.status(404);
    next(error);
  }
};

const deleteService = async (req, res, next) => {
  try {
    await serviceService.deleteService(req.params.id);
    res.status(200).json({ success: true, message: 'Service deleted' });
  } catch (error) {
    if (error.message === 'Service not found') res.status(404);
    next(error);
  }
};

module.exports = {
  getServices,
  createService,
  getService,
  updateService,
  deleteService,
};

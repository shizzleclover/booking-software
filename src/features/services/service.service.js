const Service = require('./service.model');

const getAllServices = async () => {
  return await Service.find({});
};

const createService = async (serviceData) => {
  return await Service.create(serviceData);
};

const getServiceById = async (id) => {
  const service = await Service.findById(id);
  if (!service) throw new Error('Service not found');
  return service;
};

const updateService = async (id, serviceData) => {
  const service = await Service.findByIdAndUpdate(id, serviceData, { new: true });
  if (!service) throw new Error('Service not found');
  return service;
};

const deleteService = async (id) => {
  const service = await Service.findByIdAndDelete(id);
  if (!service) throw new Error('Service not found');
  return service;
};

module.exports = {
  getAllServices,
  createService,
  getServiceById,
  updateService,
  deleteService,
};

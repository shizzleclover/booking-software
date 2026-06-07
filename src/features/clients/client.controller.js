const clientService = require('./client.service');

const getClients = async (req, res, next) => {
  try {
    const clients = await clientService.getAllClients();
    res.status(200).json({ success: true, data: clients });
  } catch (error) {
    next(error);
  }
};

const getClient = async (req, res, next) => {
  try {
    const client = await clientService.getClientByPhone(req.params.phone);
    res.status(200).json({ success: true, data: client });
  } catch (error) {
    if (error.message === 'Client not found') res.status(404);
    next(error);
  }
};

module.exports = {
  getClients,
  getClient,
};

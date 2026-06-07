const Client = require('./client.model');

const getAllClients = async () => {
  return await Client.find({});
};

const getClientByPhone = async (phone_number) => {
  const client = await Client.findOne({ phone_number });
  if (!client) throw new Error('Client not found');
  return client;
};

const createOrUpdateClient = async (phone_number, name, revenue_to_add = 0, increment_booking = false) => {
  let client = await Client.findOne({ phone_number });
  
  if (client) {
    if (name) client.name = name;
    client.total_revenue += revenue_to_add;
    if (increment_booking) client.lifetime_bookings += 1;
    await client.save();
  } else {
    client = await Client.create({
      phone_number,
      name,
      total_revenue: revenue_to_add,
      lifetime_bookings: increment_booking ? 1 : 0
    });
  }
  return client;
};

module.exports = {
  getAllClients,
  getClientByPhone,
  createOrUpdateClient,
};

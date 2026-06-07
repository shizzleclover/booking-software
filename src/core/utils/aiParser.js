const Groq = require('groq-sdk');
const Service = require('../../features/services/service.model');

/**
 * Utility to parse natural language text into a structured booking object using Groq.
 */
const parseBookingText = async (text) => {
  // Ensure we grab the key when the function is called
  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

  // Fetch available services from DB so the AI knows what to match against
  const services = await Service.find({}).select('_id name default_price');
  
  const systemPrompt = `
    You are an AI assistant for a beauty business scheduling system.
    Extract the booking details from the provided text and output ONLY valid JSON.
    
    Match the service requested to one of the following available services:
    ${JSON.stringify(services)}
    
    The JSON structure MUST exactly match this schema:
    {
      "client_name": "String (extract name)",
      "client_phone": "String (extract phone or use 'UNKNOWN' if not provided)",
      "service_id": "String (the _id of the matched service from the list above)",
      "start_time": "ISO 8601 Datetime String (calculate based on today's date and the requested time)",
      "is_home_service": "Boolean (true if they mentioned home service or a location other than the studio)",
      "location_notes": "String (extract location details if any, otherwise empty string)",
      "total_price": "Number (extract price if mentioned, otherwise use the default_price of the matched service)",
      "deposit_paid": "Number (extract deposit paid if mentioned, otherwise 0)"
    }
  `;

  try {
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: text }
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0,
      response_format: { type: 'json_object' }
    });

    const parsedData = JSON.parse(chatCompletion.choices[0]?.message?.content || '{}');
    return parsedData;

  } catch (error) {
    console.error("AI Parsing Error:", error);
    throw new Error('Failed to parse input with AI. Please check the text or try manual entry.');
  }
};

module.exports = {
  parseBookingText
};

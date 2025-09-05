const mongoose = require('mongoose');

const appointmentModel = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  message: { type: String }
});

module.exports = mongoose.model('Appointment', appointmentModel);
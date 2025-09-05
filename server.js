//try 1

// const express = require('express');
// const mongoose = require('mongoose');
// const cors = require('cors');
// require('dotenv').config();

// const app = express();
// app.use(cors());
// app.use(express.json());

// mongoose.connect(process.env.MONGO_URI)
//   .then(() => console.log('MongoDB bağlantısı başarılı'))
//   .catch(err => console.error(err));

// app.use('/api/appointments', require('./routes/AppointmentRoutes'));

// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => console.log(`Sunucu çalışıyor: ${PORT}`));

//try 2

// const express = require('express');
// const mongoose = require('mongoose');
// const cors = require('cors');

// const app = express();
// app.use(cors());
// app.use(express.json());

// mongoose.connect('mongodb://localhost:27017/psikolog', {
//   useNewUrlParser: true,
//   useUnifiedTopology: true,
// });

// // Randevu modeli
// const Appointment = mongoose.model('Appointment', new mongoose.Schema({
//   date: String,
//   time: String,
// }));

// // Belirli bir tarihteki mevcut saatleri döndür
// app.get('/api/availability/:date', async (req, res) => {
//   const allTimes = ['10:00', '11:00', '13:00', '14:00', '15:00'];
//   const { date } = req.params;

//   const booked = await Appointment.find({ date });
//   const bookedTimes = booked.map(b => b.time);

//   const available = allTimes.filter(t => !bookedTimes.includes(t));
//   res.json({ available });
// });

// // Yeni randevu kaydet
// app.post('/api/book', async (req, res) => {
//   const { date, time } = req.body;
//   const existing = await Appointment.findOne({ date, time });

//   if (existing) {
//     return res.status(400).json({ error: 'Bu saat zaten dolu.' });
//   }

//   await Appointment.create({ date, time });
//   res.json({ message: 'Randevu kaydedildi.' });
// });

// app.listen(5000, () => {
//   console.log('Server 5000 portunda çalışıyor');
// });

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');

const app = express();
const PORT = process.env.PORT || 5000;

require('dotenv').config();

app.use(cors());
app.use(bodyParser.json());

mongoose.connect(process.env.MONGODB_URI, { 
    useNewUrlParser: true, 
    useUnifiedTopology: true 
})
  .then(() => console.log('MongoDB bağlı'))
  .catch(err => console.error(err));

const AppointmentModel = new mongoose.Schema({
  name: String,
  email: String,
  date: String,
  time: String,
  message: String
});

const Appointment = mongoose.model('Appointment', AppointmentModel);
//creating new appointment
app.post('/api/appointments', async (req, res) => {
    try {
      const newAppointment = new Appointment(req.body);
      await newAppointment.save();
      res.status(200).json({ message: 'Randevu alındı' });
    } catch (err) {
      res.status(500).json({ error: 'Bir hata oluştu' });
    }
  });
//getting full hours by date 
app.get('/api/appointments/:date', async (req, res) => {
    const { date } = req.params;
    try {
      const appointments = await Appointment.find({ date });
      const fullTimes = appointments.map(app => app.time);
      res.json({ fullTimes });
    } catch (error) {
      res.status(500).json({ error: 'Saatler alınırken bir hata oluştu.' });
    }
  });
//getting all appointments
app.get('/api/appointments', async (req, res) => {
  try {
    const allAppointments = await Appointment.find().sort({ date: 1, time: 1 });
    res.json(allAppointments);
  } catch (err) {
    res.status(500).json({ error: 'Randevular alınırken bir hata oluştu.' });
  }
});  
//deleting an appointment (not actually deletes, just clears time value and makes it unvisible)
app.delete('/api/appointments/:id', async (req, res) => {
  try {
    await Appointment.findByIdAndUpdate(req.params.id, { time: '' });
    res.status(200).json({ message: 'Randevu silindi' });
  } catch (err) {
    res.status(500).json({ error: 'Silme işlemi başarısız' });
  }
});
//login authentication
app.post('/api/admin/login', async (req, res) => {
  const { email, password } = req.body;
  // if (
  //   email === process.env.ADMIN_EMAIL &&
  //   password === process.env.ADMIN_PASSWORD
  // ) {
  //   res.status(200).json({ message: 'Giriş başarılı' });
  // } else {
  //   res.status(401).json({ error: 'Geçersiz e-posta veya şifre' });
  // }
  if (email !== process.env.ADMIN_EMAIL) {
    res.status(401).json({ error: 'Geçersiz e-posta veya şifre' });
  }

  try {
    const isMatch = await bcrypt.compare(password, process.env.ADMIN_PASSWORD);
    if (!isMatch) {
      return res.status(401).json({ error: 'Geçersiz e-posta veya şifre' });
    }
    res.status(200).json({ message: 'Giriş başarılı' });
  } catch (err) {
    res.status(500).json({ error: 'Sunucu hatası' })
  }
});

app.listen(PORT, () => {
    console.log(`Sunucu http://localhost:${PORT} üzerinde çalışıyor`);
});
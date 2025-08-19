const mongoose =require('mongoose');

const reservationSchema = new mongoose.Schema({
    location:{type:String, required:true},
    checkIn: { type: Date, required: true },
    checkOut: { type: Date, required: true },
    rooms: { type: Number, required: true },
    name: { type: String, required: true },
    contact: { type: String, required: true },
    email: { type: String, required: true },
    aadhar:{type:String, required:true},
    createdAt: { type: Date, default: Date.now }
  });

  const Reservation = mongoose.model('Reservation', reservationSchema);
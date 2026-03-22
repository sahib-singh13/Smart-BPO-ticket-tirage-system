const mongoose = require("mongoose");
const config = require("../../config");

let isConnected = false;

async function connectMongo() {
  if (isConnected) {
    return mongoose.connection;
  }
  await mongoose.connect(config.mongoUri, {
    autoIndex: true
  });
  isConnected = true;
  return mongoose.connection;
}

module.exports = {
  connectMongo
};

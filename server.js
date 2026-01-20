require('dotenv').config(); // Nạp biến môi trường từ .env
const app = require('./src/app');
const connectDB = require('./src/config/db');
require('dotenv').config();

const PORT = process.env.PORT || 5000;

connectDB(); // Kết nối DB

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
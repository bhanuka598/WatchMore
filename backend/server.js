const app = require("./app");
const dotenv = require("dotenv");

dotenv.config();    // Use configureation method inside dotenv to import environment variables

const PORT = process.env.PORT;  // Import PORT from .env

// Listen to a port
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
// index.js
import express from 'express';

const app = express();
const PORT = process.env.PORT || 3001; // Use port 3001 by default or whatever is in the environment variable PORT

app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

// Removed the export default app; since it's not needed for a basic server setup

import express from 'express';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import cors from 'cors';

dotenv.config(); // Load environment variables from .env file

const app = express();
const PORT = process.env.PORT || 3001; // Use port 3001 by default

// Apply CORS to allow cross-origin requests
app.use(cors());

// Middleware to parse JSON bodies with increased limit
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true, parameterLimit: 50000 }));

// Test route to confirm the server is running
app.get('/', (req, res) => {
  res.send('Hello World!');
});

// Endpoint to handle POST requests for cover letter generation
app.post('/generate-cover-letter', (req, res) => {
  console.log('Request headers:', req.headers); // Log incoming request headers
  console.log('Request body:', req.body); // Log the body to see the data sent to this endpoint

  // Placeholder response - replace this with your actual logic
  res.status(200).json({ message: 'Received your request for generating a cover letter.' });
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});


//MongoDB connection code from https://www.mongodb.com/docs/drivers/node/current/usage-examples/find
const { MongoClient } = require("mongodb");

// Replace the uri string with your connection string.
const uri = "<connection string uri>";

const client = new MongoClient(uri);

async function run() {
  try {
    const database = client.db('sample_mflix');
    const movies = database.collection('movies');

    // Query for a movie that has the title 'Back to the Future'
    const query = { title: 'Back to the Future' };
    const movie = await movies.findOne(query);

    console.log(movie);
  } finally {
    // Ensures that the client will close when you finish/error
    await client.close();
  }
}
run().catch(console.dir);


//Old working MongoDB connection from commit 63b754a
mongoose.connect(process.env.MONGODB_URI, {
}).then(() => {
  console.log('MongoDB connected');
}).catch(err => {
  console.error('MongoDB connection error:', err);
});

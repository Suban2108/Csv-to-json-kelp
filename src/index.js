import express from 'express'
import { processFile } from './processor.js'
import dotenv from 'dotenv';
dotenv.config();


const app = express();
const FILE_PATH = process.env.CSV_FILE_PATH;

app.get('/run', async (req, res) => {
  try {
    await processFile(FILE_PATH);
    res.send('Processing complete. Check console for age distribution.');
  } catch (err) {
    console.error(err);
    res.status(500).send('Processing failed. See logs.');
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server listening on ${port}`));

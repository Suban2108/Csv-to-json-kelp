import { processFile } from './src/processor.js';
import dotenv from 'dotenv';

dotenv.config();

async function testProcessing() {
  try {
    console.log('🧪 Testing CSV processing...');
    console.log('Environment variables:');
    console.log('- DATABASE_URL:', process.env.DATABASE_URL ? 'Set' : 'Not set');
    console.log('- CSV_FILE_PATH:', process.env.CSV_FILE_PATH || 'Not set');
    console.log('- BATCH_SIZE:', process.env.BATCH_SIZE || '1000');
    
    if (!process.env.DATABASE_URL) {
      console.error('❌ DATABASE_URL not set in environment variables');
      return;
    }
    
    if (!process.env.CSV_FILE_PATH) {
      console.error('❌ CSV_FILE_PATH not set in environment variables');
      return;
    }
    
    await processFile(process.env.CSV_FILE_PATH);
    console.log('✅ Processing completed successfully!');
    
  } catch (err) {
    console.error('❌ Test failed:', err.message);
    console.error(err.stack);
  }
}

testProcessing();

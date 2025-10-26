import { createReadStream } from 'fs';
import { createInterface } from 'readline';
import { splitCsvLine, setNested, buildObjectFromRow } from '../utils/CsvSplits.js';
import { Pool } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const BATCH_SIZE = parseInt(process.env.BATCH_SIZE || '1000', 10);

function mapToDbRow(obj) {
  const firstName = obj?.name?.firstName || '';
  const lastName = obj?.name?.lastName || '';
  const age = obj?.age ? parseInt(obj.age, 10) : null;

  const name = `${firstName} ${lastName}`.trim();
  const address = obj.address || null;

  const additional = JSON.parse(JSON.stringify(obj));
  if (additional.name) delete additional.name.firstName, additional.name.lastName;
  if (additional.name && Object.keys(additional.name).length === 0) delete additional.name;
  if (additional.age) delete additional.age;

  if (additional.address) {
    delete additional.address;
  }

  return { name, age, address, additional_info: Object.keys(additional).length ? additional : null };
}

async function processFile(filePath) {
  console.log(`🚀 Starting to process file: ${filePath}`);
  
  try {
    const stream = createReadStream(filePath);
    const rl = createInterface({ input: stream, crlfDelay: Infinity });

    let headers = null;
    let batch = [];
    let total = 0;

    const buckets = { lt20: 0, btw20_40: 0, btw40_60: 0, gt60: 0 };

    for await (const line of rl) {
      if (headers === null) {
        headers = splitCsvLine(line).map(h => h.trim());
        console.log(`📋 Headers found: ${headers.join(', ')}`);
        continue;
      }
      if (line.trim() === '') continue;

      try {
        const values = splitCsvLine(line);
        const obj = buildObjectFromRow(headers, values);
        const dbrow = mapToDbRow(obj);

        const age = Number(dbrow.age);
        if (!Number.isNaN(age)) {
          if (age < 20) buckets.lt20++;
          else if (age <= 40) buckets.btw20_40++;
          else if (age <= 60) buckets.btw40_60++;
          else buckets.gt60++;
        }

        batch.push(dbrow);
        total++;

        if (batch.length >= BATCH_SIZE) {
          console.log(`💾 Inserting batch of ${batch.length} records...`);
          await insertBatch(batch);
          batch = [];
        }
      } catch (err) {
        console.error(`❌ Error processing line ${total + 1}:`, err.message);
        console.error(`Line content: ${line.substring(0, 100)}...`);
        continue;
      }
    }
    
    if (batch.length) {
      console.log(`💾 Inserting final batch of ${batch.length} records...`);
      await insertBatch(batch);
    }

    printDistribution(buckets, total);
    console.log(`✅ Total rows processed: ${total}`);
    
  } catch (err) {
    console.error('❌ File processing failed:', err.message);
    throw err;
  }
}

async function insertBatch(batch) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const text = 'INSERT INTO users (name, age, address, additional_info) VALUES ' +
      batch.map((_, i) => `($${i*4+1}, $${i*4+2}, $${i*4+3}::jsonb, $${i*4+4}::jsonb)`).join(',') +
      ' RETURNING id';
    const values = batch.flatMap(r => [r.name, r.age, r.address ? JSON.stringify(r.address) : null, r.additional_info ? JSON.stringify(r.additional_info) : null]);
    const result = await client.query(text, values);
    await client.query('COMMIT');
    console.log(`✅ Successfully inserted ${result.rowCount} records`);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Insert batch failed:', err.message);
    console.error('Batch size:', batch.length);
    console.error('Sample record:', JSON.stringify(batch[0], null, 2));
    throw err;
  } finally {
    client.release();
  }
}

function printDistribution(buckets, total) {
  const pct = (n) => total ? ((n/total)*100).toFixed(2) : '0.00';
  console.log('Age-Group % Distribution\n');
  console.log(`< 20\t${pct(buckets.lt20)}%`);
  console.log(`20 to 40\t${pct(buckets.btw20_40)}%`);
  console.log(`40 to 60\t${pct(buckets.btw40_60)}%`);
  console.log(`> 60\t${pct(buckets.gt60)}%`);
}

export { processFile };

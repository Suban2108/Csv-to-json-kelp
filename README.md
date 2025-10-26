# CSV to JSON Converter with PostgreSQL Storage

A Node.js application that converts CSV files to JSON format and stores the data in a PostgreSQL database. Perfect for data migration, ETL processes, and bulk data import operations.

## 🚀 Features

- **CSV Processing**: Handles nested CSV fields (e.g., `name.firstName`, `address.city`)
- **JSON Conversion**: Converts CSV data to structured JSON objects
- **PostgreSQL Storage**: Bulk inserts data into PostgreSQL database
- **Batch Processing**: Processes large files efficiently with configurable batch sizes
- **Age Distribution**: Automatically calculates and displays age group statistics
- **Error Handling**: Comprehensive error reporting and logging
- **REST API**: Simple HTTP endpoint to trigger processing

## 📋 Prerequisites

Before you begin, make sure you have:

- **Node.js** (version 14 or higher) - [Download here](https://nodejs.org/)
- **PostgreSQL** database - [Download here](https://www.postgresql.org/download/)
- **Git** (optional) - [Download here](https://git-scm.com/)

## 🛠️ Installation

### 1. Clone or Download the Project

If you have Git installed:
```bash
git clone <your-repository-url>
cd csv-to-json
```

Or simply download and extract the project files to a folder.

### 2. Install Dependencies

Open your terminal/command prompt in the project folder and run:

```bash
npm install
```

This will install all required packages:
- `express` - Web server framework
- `pg` - PostgreSQL client for Node.js
- `dotenv` - Environment variable management
- `nodemon` - Development server (auto-restart)

### 3. Database Setup

#### Option A: Using Docker (Recommended for Beginners)

If you have Docker installed, you can quickly start a PostgreSQL database:

```bash
docker run --name csv-postgres -e POSTGRES_PASSWORD=password -e POSTGRES_DB=csvdb -p 5432:5432 -d postgres:13
```

#### Option B: Local PostgreSQL Installation

1. Install PostgreSQL on your system
2. Create a new database:
   ```sql
   CREATE DATABASE csvdb;
   ```

### 4. Environment Configuration

Create a `.env` file in the project root directory:

```env
# Database Configuration
DATABASE_URL=postgresql://postgres:password@localhost:5432/csvdb

# File Configuration
CSV_FILE_PATH=./big_test.csv

# Processing Configuration
BATCH_SIZE=1000

# Server Configuration
PORT=3000
```

**Important**: Replace the database credentials with your actual PostgreSQL settings:
- `postgres` - your database username
- `password` - your database password
- `csvdb` - your database name
- `localhost:5432` - your database host and port

## 🗄️ Database Setup

Run the database setup script to create the required table:

```bash
npm run setup-db
```

This will:
- Test your database connection
- Create the `users` table with proper schema
- Show current record count

Expected output:
```
🔧 Setting up database...
✅ Database connection successful
✅ Database table "users" created successfully
📊 Current records in users table: 0
```

## 📊 Understanding Your CSV Format

Your CSV file should have headers that support nested JSON structure. For example:

```csv
name.firstName,name.lastName,age,address.line1,address.city,address.zip,email,phone,department,employee.id
"John","Doe",25,"123 Main St","New York",10001,"john@example.com","555-1234","IT","EMP001"
"Jane","Smith",30,"456 Oak Ave","Los Angeles",90210,"jane@example.com","555-5678","HR","EMP002"
```

This will be converted to JSON like:
```json
{
  "name": {
    "firstName": "John",
    "lastName": "Doe"
  },
  "age": 25,
  "address": {
    "line1": "123 Main St",
    "city": "New York",
    "zip": 10001
  },
  "email": "john@example.com",
  "phone": "555-1234",
  "department": "IT",
  "employee": {
    "id": "EMP001"
  }
}
```

## 🚀 Usage

### Method 1: Using the Web Server (Recommended)

1. **Start the server:**
   ```bash
   npm start
   ```

2. **Process your CSV file:**
   Open your browser and go to: `http://localhost:3000/run`

   Or use curl:
   ```bash
   curl http://localhost:3000/run
   ```

### Method 2: Direct Processing (Testing)

For testing or debugging, you can run the processing directly:

```bash
npm run test
```

### Method 3: Development Mode

For development with auto-restart:

```bash
npm run dev
```

## 📈 Understanding the Output

When processing completes, you'll see:

```
🚀 Starting to process file: ./big_test.csv
📋 Headers found: name.firstName, name.lastName, age, address.line1, address.city, address.zip, email, phone, department, employee.id
💾 Inserting batch of 1000 records...
✅ Successfully inserted 1000 records
💾 Inserting batch of 1000 records...
✅ Successfully inserted 1000 records
...
Age-Group % Distribution

< 20    15.23%
20 to 40    45.67%
40 to 60    28.90%
> 60    10.20%
✅ Total rows processed: 50000
```

## 🗃️ Database Schema

The application creates a `users` table with the following structure:

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  age INTEGER,
  address JSONB,
  additional_info JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Field Mapping:
- **name**: Combined first and last name (e.g., "John Doe")
- **age**: Extracted age as integer
- **address**: JSON object containing address fields
- **additional_info**: JSON object containing all other fields (email, phone, department, etc.)

## 🔧 Configuration Options

### Environment Variables

| Variable | Description | Default | Example |
|----------|-------------|---------|---------|
| `DATABASE_URL` | PostgreSQL connection string | Required | `postgresql://user:pass@host:port/db` |
| `CSV_FILE_PATH` | Path to your CSV file | Required | `./data.csv` |
| `BATCH_SIZE` | Records per batch insert | `1000` | `500` |
| `PORT` | Server port | `3000` | `8080` |

### Batch Size Optimization

- **Small files (< 10K records)**: Use batch size 100-500
- **Medium files (10K-100K records)**: Use batch size 1000-2000
- **Large files (> 100K records)**: Use batch size 2000-5000

## 🐛 Troubleshooting

### Common Issues

#### 1. Database Connection Failed
```
❌ Database connection failed: connection refused
```
**Solution**: 
- Check if PostgreSQL is running
- Verify your `DATABASE_URL` in `.env`
- Ensure database exists

#### 2. File Not Found
```
❌ File processing failed: ENOENT: no such file or directory
```
**Solution**:
- Check `CSV_FILE_PATH` in `.env`
- Ensure the CSV file exists
- Use absolute path if needed

#### 3. Permission Denied
```
❌ Insert batch failed: permission denied for table users
```
**Solution**:
- Check database user permissions
- Ensure user can create/insert into tables

#### 4. Memory Issues with Large Files
**Solution**:
- Reduce `BATCH_SIZE` in `.env`
- Process files in smaller chunks
- Increase Node.js memory: `node --max-old-space-size=4096 src/index.js`

### Getting Help

1. **Check the logs**: The application provides detailed error messages
2. **Verify environment**: Run `npm run setup-db` to test database connection
3. **Test with small file**: Try with a small CSV file first
4. **Check file format**: Ensure CSV has proper headers and formatting

## 📁 Project Structure

```
csv-to-json/
├── src/
│   ├── index.js          # Main server file
│   ├── processor.js      # CSV processing logic
│   └── db.js            # Database utilities
├── utils/
│   └── CsvSplits.js     # CSV parsing utilities
├── big_test.csv         # Sample CSV file
├── db-setup.js          # Database setup script
├── test-processing.js   # Test script
├── package.json         # Dependencies and scripts
└── README.md           # This file
```

## 🚀 Next Steps

Once you have the basic setup working:

1. **Customize the schema**: Modify the database table structure for your needs
2. **Add validation**: Implement data validation rules
3. **Add more endpoints**: Create REST API endpoints for data retrieval
4. **Add authentication**: Secure your API endpoints
5. **Deploy**: Deploy to cloud platforms like Heroku, AWS, or DigitalOcean

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

**Happy coding! 🎉**

If you encounter any issues or have questions, please check the troubleshooting section above or create an issue in the repository.

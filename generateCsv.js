// generate-big-csv.js
const fs = require("fs");

const ROWS = 50000; // change to 100000 if you want a bigger file
const FILE = "./big_test.csv";

const headers = [
  "name.firstName",
  "name.lastName",
  "age",
  "address.line1",
  "address.city",
  "address.zip",
  "email",
  "phone",
  "department",
  "employee.id"
];

function randomChoice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

const firstNames = ["John", "Jane", "Alice", "Bob", "Carlos", "Diana", "Eve", "Frank", "Grace"];
const lastNames = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis"];
const cities = ["New York", "Los Angeles", "Chicago", "Houston", "Phoenix", "Austin", "Seattle", "Denver"];
const departments = ["Sales", "Engineering", "HR", "Finance", "Marketing", "Support"];

const stream = fs.createWriteStream(FILE);
stream.write(headers.join(",") + "\n");

for (let i = 1; i <= ROWS; i++) {
  const f = randomChoice(firstNames);
  const l = randomChoice(lastNames);
  const age = Math.floor(Math.random() * 70) + 10; // 10–80
  const city = randomChoice(cities);
  const dept = randomChoice(departments);
  const line1 = `${Math.floor(Math.random() * 999)} Main St`;
  const zip = 10000 + Math.floor(Math.random() * 90000);
  const email = `${f.toLowerCase()}.${l.toLowerCase()}${i}@example.com`;
  const phone = `555-${Math.floor(1000000 + Math.random() * 8999999)}`;
  const empid = `EMP${String(i).padStart(5, "0")}`;

  const row = [
    `"${f}"`,
    `"${l}"`,
    age,
    `"${line1}"`,
    `"${city}"`,
    zip,
    `"${email}"`,
    `"${phone}"`,
    `"${dept}"`,
    `"${empid}"`
  ];

  stream.write(row.join(",") + "\n");
}

stream.end(() => console.log(`✅ Generated ${ROWS} rows to ${FILE}`));

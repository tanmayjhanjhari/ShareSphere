const mysql = require('mysql');

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',         // use your MySQL username
  password: 'rootroot',         // use your MySQL password (empty if none)
  database: 'dbmsdemo'  // name of your emergency demo database
});

db.connect((err) => {
  if (err) {
    console.error('MySQL connection failed:', err);
    return;
  }
  console.log('Connected to MySQL database (dbmsdemo)');
});

module.exports = db;

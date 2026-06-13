const { sql, config } = require("./config/db");

async function testConnection() {
  try {
    console.log("Connecting...");

    const pool = await sql.connect(config);

    console.log("SQL Connected");

    const result = await pool
      .request()
      .query("SELECT GETDATE() AS CurrentDate");

    console.log(result.recordset);

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

testConnection();

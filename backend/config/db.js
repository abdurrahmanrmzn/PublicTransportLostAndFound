
const sql = require("mssql/msnodesqlv8");

const config = {
    server: "localhost\\SQLEXPRESS",
    database: "LostAndFoundDB",
    driver: "ODBC Driver 18 for SQL Server",
    options: {
        trustedConnection: true,
        trustServerCertificate: true
    }
};

let poolPromise;

function connectDB() {
    if (!poolPromise) {
        poolPromise = sql.connect(config)
            .then(pool => {
                console.log("SQL Server connected successfully!");
                return pool;
            })
            .catch(error => {
                poolPromise = null;
                console.error("Database connection failed:", error.message);
                throw error;
            });
    }

    return poolPromise;
}

module.exports = { sql, connectDB };

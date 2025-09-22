import { Pool } from "pg";

export const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "5432"),
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "postgres",
  database: process.env.DB_NAME || "voucher_db",
  max: 30,
});

export async function initializeDatabase() {
  const maxRetries = 5;
  const retryDelay = 5000;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const client = await pool.connect();
      console.log("Database connection initialized");

      await client.query(`
            CREATE TABLE IF NOT EXISTS campaigns (
                id VARCHAR(255) PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                prefix VARCHAR(255) NOT NULL,
                valid_from VARCHAR(255) NOT NULL,
                valid_to VARCHAR(255) NOT NULL,
                created_at BIGINT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS vouchers (
                code VARCHAR(255) PRIMARY KEY,
                campaign_id VARCHAR(255) NOT NULL,
                created_at BIGINT NOT NULL,
                discount_type VARCHAR(50) NOT NULL,
                discount_value DECIMAL(10,2) NOT NULL,
                usage_limit INTEGER NOT NULL,
                times_used INTEGER NOT NULL DEFAULT 0,
                currency VARCHAR(10) NOT NULL,
                CONSTRAINT fk_campaign
                    FOREIGN KEY(campaign_id) 
                    REFERENCES campaigns(id)
                    ON DELETE CASCADE
            );

            CREATE INDEX IF NOT EXISTS idx_vouchers_campaign_id 
            ON vouchers(campaign_id);
        `);

      const result = await client.query("SELECT NOW()");
      console.log("Database connection verified:", result.rows[0]);

      client.release();
      return true;
    } catch (error) {
      console.error(
        `Database initialization attempt ${attempt} failed:`,
        error,
      );

      if (attempt === maxRetries) {
        console.error(
          "Max retries reached. Giving up database initialization.",
        );
        throw error;
      }

      console.log(`Waiting ${retryDelay / 1000} seconds before retry...`);
      await new Promise((resolve) => setTimeout(resolve, retryDelay));
    }
  }

  throw new Error("Failed to initialize database after maximum retries");
}

export const isConnected = () => pool.totalCount > 0;

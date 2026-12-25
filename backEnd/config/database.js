import { Sequelize } from "sequelize";
import dotenv from "dotenv";

dotenv.config();
const { DATABASE_NAME, DB_USER, DB_PASSWORD, DB_PORT, DB_HOST } = process.env;

const sequelize = new Sequelize(DATABASE_NAME, DB_USER, DB_PASSWORD, {
  host: DB_HOST,
  port: DB_PORT,
  dialect: "postgres",
  logging: false,
});

// sync() creates missing tables but does not add columns to existing ones.
async function addMissingColumns() {
  await sequelize.query(`
    ALTER TABLE orders
      ADD COLUMN IF NOT EXISTS placed_at TIMESTAMPTZ,
      ADD COLUMN IF NOT EXISTS payment_method VARCHAR(30),
      ADD COLUMN IF NOT EXISTS delivery_price DECIMAL(10, 2),
      ADD COLUMN IF NOT EXISTS tax DECIMAL(10, 2),
      ADD COLUMN IF NOT EXISTS contact_email VARCHAR(255),
      ADD COLUMN IF NOT EXISTS contact_phone VARCHAR(20),
      ADD COLUMN IF NOT EXISTS shipping_address TEXT;
    ALTER TABLE ordered_items
      ADD COLUMN IF NOT EXISTS unit_price DECIMAL(10, 2);
  `);
}

async function initDatabase() {
  try {
    await sequelize.authenticate();
    console.log("DATABASE CONNECTED!");
    await sequelize.sync();
    await addMissingColumns();
    console.log("DATABASE MODEL SYNCED!");
  } catch (error) {
    console.error(`ERROR: ${error}`);
  }
}

export { sequelize, initDatabase };

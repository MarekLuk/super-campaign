import { Pool, QueryResult } from "pg";
import { Campaign, Voucher } from "../models/types";
import { CampaignRepository, VoucherRepository } from "./interfaces";

export class PostgresCampaignRepository implements CampaignRepository {
  private pool: Pool;
  private initialized: boolean = false;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  private async ensureInitialized() {
    if (!this.initialized) {
      await this.pool.query(`
                CREATE TABLE IF NOT EXISTS campaigns (
                    id VARCHAR(255) PRIMARY KEY,
                    name VARCHAR(255) NOT NULL UNIQUE,
                    prefix VARCHAR(255) NOT NULL,
                    valid_from VARCHAR(255) NOT NULL,
                    valid_to VARCHAR(255) NOT NULL,
                    created_at BIGINT NOT NULL
                )
            `);
      this.initialized = true;
    }
  }

  async create(
    c: Omit<Campaign, "id" | "createdAt"> & { id: string; createdAt: number },
  ): Promise<Campaign> {
    await this.ensureInitialized();
    await this.pool.query(
      `INSERT INTO campaigns (id, name, prefix, valid_from, valid_to, created_at) 
			VALUES ($1, $2, $3, $4, $5, $6)`,
      [c.id, c.name, c.prefix, c.validFrom, c.validTo, c.createdAt],
    );
    return c as Campaign;
  }

  async list(): Promise<Campaign[]> {
    await this.ensureInitialized();
    const result = await this.pool.query<Campaign>(
      'SELECT id, name, prefix, valid_from as "validFrom", valid_to as "validTo", created_at as "createdAt" FROM campaigns',
    );
    return result.rows;
  }

  async get(id: string): Promise<Campaign | undefined> {
    await this.ensureInitialized();
    const result = await this.pool.query<Campaign>(
      'SELECT id, name, prefix, valid_from as "validFrom", valid_to as "validTo", created_at as "createdAt" FROM campaigns WHERE id = $1',
      [id],
    );
    return result.rows[0];
  }

  async findByName(name: string): Promise<Campaign | undefined> {
    await this.ensureInitialized();
    const result: QueryResult = await this.pool.query(
      'SELECT id, name, prefix, valid_from as "validFrom", valid_to as "validTo", created_at as "createdAt" FROM campaigns WHERE name = $1',
      [name],
    );
    return result.rows[0] as Campaign | undefined;
  }
  async delete(id: string): Promise<void> {
    await this.ensureInitialized();
    await this.pool.query("DELETE FROM campaigns WHERE id = $1", [id]);
  }
}

export class PostgresVoucherRepository implements VoucherRepository {
  private pool: Pool;
  private initialized = false;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  private async ensureInitialized(): Promise<void> {
    if (!this.initialized) {
      try {
        await this.pool.query(`
                    CREATE TABLE IF NOT EXISTS vouchers (
                        code VARCHAR(255) PRIMARY KEY,
                        campaign_id VARCHAR(255) NOT NULL,
                        created_at BIGINT NOT NULL,
                        discount_type VARCHAR(50) NOT NULL,
                        discount_value DECIMAL(10,2) NOT NULL,
                        usage_limit INTEGER NOT NULL,
                        times_used INTEGER NOT NULL DEFAULT 0,
                        currency VARCHAR(10) NOT NULL
                    );

                    CREATE INDEX IF NOT EXISTS idx_vouchers_campaign_id ON vouchers(campaign_id);
                    CREATE INDEX IF NOT EXISTS idx_vouchers_code ON vouchers(code);

                    ALTER TABLE vouchers SET (
                        autovacuum_vacuum_scale_factor = 0.0,
                        autovacuum_vacuum_threshold = 5000,
                        autovacuum_analyze_scale_factor = 0.0,
                        autovacuum_analyze_threshold = 5000
                    );
                `);
        this.initialized = true;
      } catch (error) {
        console.error("Failed to initialize vouchers table:", error);
        throw error;
      }
    }
  }

  async addMany(campaignId: string, vouchers: Voucher[]): Promise<number> {
    await this.ensureInitialized();

    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      let totalInserted = 0;
      const params: (string | number)[] = [];
      const values = vouchers
        .map((v) => {
          params.push(
            v.code,
            campaignId,
            v.createdAt,
            v.discount_type,
            v.discount_value,
            v.usage_limit,
            v.times_used,
            v.currency,
          );
          const offset = params.length - 8;
          return `($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4}, $${offset + 5}, $${offset + 6}, $${offset + 7}, $${offset + 8})`;
        })
        .join(",");

      const insertResult: QueryResult = await client.query(
        `
				INSERT INTO vouchers 
				(code, campaign_id, created_at, discount_type, discount_value, usage_limit, times_used, currency)
				VALUES ${values}
				ON CONFLICT (code) DO NOTHING
				RETURNING code;
				`,
        params,
      );

      totalInserted = insertResult.rowCount || 0;
      await client.query("COMMIT");
      return totalInserted;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async listByCampaign(campaignId: string): Promise<Voucher[]> {
    await this.ensureInitialized();
    const result = await this.pool.query<Voucher>(
      `SELECT 
				code,
				campaign_id as "campaignId",
				created_at as "createdAt",
				discount_type,
				discount_value,
				usage_limit,
				times_used,
				currency
			FROM vouchers 
			WHERE campaign_id = $1`,
      [campaignId],
    );
    return result.rows;
  }

  async listByCampaignBatch(
    campaignId: string,
    limit: number,
    offset: number,
  ): Promise<Voucher[]> {
    await this.ensureInitialized();
    const result = await this.pool.query<Voucher>(
      `SELECT 
				code,
				campaign_id as "campaignId",
				created_at as "createdAt",
				discount_type,
				discount_value,
				usage_limit,
				times_used,
				currency
			FROM vouchers 
			WHERE campaign_id = $1
			ORDER BY created_at ASC
			LIMIT $2 OFFSET $3`,
      [campaignId, limit, offset],
    );
    return result.rows;
  }

  async deleteByCampaign(campaignId: string): Promise<void> {
    await this.ensureInitialized();
    await this.pool.query("DELETE FROM vouchers WHERE campaign_id = $1", [
      campaignId,
    ]);
  }

  async hasCode(code: string): Promise<boolean> {
    await this.ensureInitialized();
    const result = await this.pool.query<{ exists: boolean }>(
      "SELECT EXISTS(SELECT 1 FROM vouchers WHERE code = $1)",
      [code],
    );
    return result.rows[0]?.exists ?? false;
  }

  async addCode(_code: string): Promise<void> {
    return Promise.resolve();
  }

  async removeCode(code: string): Promise<void> {
    await this.ensureInitialized();
    await this.pool.query("DELETE FROM vouchers WHERE code = $1", [code]);
  }
}

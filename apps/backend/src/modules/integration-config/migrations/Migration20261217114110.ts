import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261217114110 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table if not exists "integration_config" ("id" text not null, "category" text not null, "provider_name" text not null, "status" text not null default 'not_configured', "countries" text null, "notes" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "integration_config_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_integration_config_deleted_at" ON "integration_config" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "integration_config" cascade;`);
  }

}

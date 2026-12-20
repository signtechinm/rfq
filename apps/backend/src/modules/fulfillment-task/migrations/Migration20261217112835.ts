import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261217112835 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table if not exists "fulfillment_task" ("id" text not null, "order_reference" text not null, "customer_name" text not null, "country_code" text not null, "vendor_name" text null, "status" text not null default 'ready_to_pick', "notes" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "fulfillment_task_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_fulfillment_task_deleted_at" ON "fulfillment_task" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "fulfillment_task" cascade;`);
  }

}

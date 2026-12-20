import { ConfigService } from "@nestjs/config";
import type { TypeOrmModuleOptions } from "@nestjs/typeorm";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export const typeOrmConfig = (configService: ConfigService) : TypeOrmModuleOptions => ({
   type: "postgres",
   host: configService.get("DATABASE_HOST"),
   port: configService.get("DATABASE_PORT"),
   username: configService.get("DATABASE_USER"),
   password: configService.get("DATABASE_PASS"),
   database: configService.get("DATABASE_NAME"),
   ssl: true,
   logging: true,
   entities: [join(__dirname + '../../**/*.entity.{js,ts}')],
   synchronize: true,
})
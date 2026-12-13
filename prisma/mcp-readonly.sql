-- Run once as the database administrator after Prisma has created the schema.
-- Set a strong local password interactively with: \password gpu_mcp_reader
CREATE ROLE gpu_mcp_reader LOGIN;
GRANT CONNECT ON DATABASE gpus TO gpu_mcp_reader;
GRANT USAGE ON SCHEMA public TO gpu_mcp_reader;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO gpu_mcp_reader;
ALTER DEFAULT PRIVILEGES FOR ROLE gpu IN SCHEMA public
  GRANT SELECT ON TABLES TO gpu_mcp_reader;

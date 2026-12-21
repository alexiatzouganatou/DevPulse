CREATE TABLE IF NOT EXISTS users(id uuid PRIMARY KEY,email text UNIQUE NOT NULL,password_hash text NOT NULL);
CREATE TABLE IF NOT EXISTS sessions(token_hash text PRIMARY KEY,user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS monitors(id uuid PRIMARY KEY,user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,name text NOT NULL,url text NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS checks(id uuid PRIMARY KEY,monitor_id uuid NOT NULL REFERENCES monitors(id) ON DELETE CASCADE,checked_at timestamptz NOT NULL DEFAULT now(),status integer,latency integer NOT NULL CHECK(latency>=0),ok boolean NOT NULL,error text);
CREATE INDEX IF NOT EXISTS checks_monitor_time ON checks(monitor_id,checked_at DESC);
CREATE INDEX IF NOT EXISTS monitors_owner ON monitors(user_id);

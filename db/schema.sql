CREATE TABLE IF NOT EXISTS accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    balance NUMERIC(18, 2) NOT NULL DEFAULT 0,
    currency VARCHAR(3) NOT NULL DEFAULT 'KZT',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CHECK (currency ~ '^[A-Z]{3}$')
);

CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    type VARCHAR(10) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CHECK (type IN ('income', 'expense')),
    UNIQUE (id, type)
);

CREATE TABLE IF NOT EXISTS transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    account_id UUID NOT NULL
        REFERENCES accounts(id) ON DELETE RESTRICT,

    category_id UUID NOT NULL,

    amount NUMERIC(14, 2) NOT NULL,
    amount_kzt NUMERIC(18, 2) NOT NULL,
    type VARCHAR(10) NOT NULL,
    date DATE NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'KZT',
    note VARCHAR(200) NOT NULL DEFAULT '',

    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    FOREIGN KEY (category_id, type)
        REFERENCES categories(id, type)
        ON DELETE RESTRICT,

    CHECK (amount > 0),
    CHECK (amount_kzt >= 0),
    CHECK (type IN ('income', 'expense')),
    CHECK (date <= CURRENT_DATE),
    CHECK (currency ~ '^[A-Z]{3}$')
);

CREATE INDEX IF NOT EXISTS idx_transactions_account
    ON transactions(account_id);

CREATE INDEX IF NOT EXISTS idx_transactions_category
    ON transactions(category_id);

CREATE INDEX IF NOT EXISTS idx_transactions_date
    ON transactions(date);

CREATE EXTENSION IF NOT EXISTS pg_trgm;

DROP INDEX IF EXISTS idx_transactions_note;

CREATE INDEX IF NOT EXISTS idx_transactions_note_trgm
    ON transactions USING GIN (note gin_trgm_ops);



ALTER TABLE transactions
ADD COLUMN IF NOT EXISTS amount_account NUMERIC(18, 2);


UPDATE transactions t
SET amount_account = CASE
    WHEN a.currency = t.currency THEN t.amount
    WHEN a.currency = 'KZT' THEN t.amount_kzt
END
FROM accounts a
WHERE a.id = t.account_id
  AND t.amount_account IS NULL;



ALTER TABLE transactions
ALTER COLUMN amount_account SET NOT NULL;

ALTER TABLE transactions
DROP CONSTRAINT IF EXISTS chk_amount_account;

ALTER TABLE transactions
ADD CONSTRAINT chk_amount_account
CHECK (amount_account >= 0);
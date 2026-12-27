BEGIN;

INSERT INTO accounts (name, balance, currency)
VALUES
    ('Cash', 50000, 'KZT'),
    ('Kaspi Gold', 150000, 'KZT'),
    ('Savings', 300000, 'KZT'),
    ('USD Account', 500, 'USD'),
    ('EUR Account', 200, 'EUR')
ON CONFLICT (name) DO NOTHING;

INSERT INTO categories (name, type)
VALUES
    ('salary', 'income'),
    ('gift', 'income'),
    ('freelance', 'income'),
    ('food', 'expense'),
    ('transport', 'expense'),
    ('rent', 'expense'),
    ('health', 'expense'),
    ('entertainment', 'expense')
ON CONFLICT (name) DO NOTHING;

INSERT INTO transactions (
    account_id,
    category_id,
    amount,
    amount_kzt,
    amount_account,
    type,
    date,
    currency,
    note
)
SELECT
    a.id,
    c.id,
    v.amount,
    v.amount_kzt,
    CASE
        WHEN a.currency = v.currency THEN v.amount
        WHEN a.currency = 'KZT' THEN v.amount_kzt
    END,
    c.type,
    CURRENT_DATE - v.days_ago,
    v.currency,
    v.note
FROM (
    VALUES
    ('Kaspi Gold', 'salary', 150000, 150000, 10, 'KZT', 'Monthly salary'),
    ('Kaspi Gold', 'gift', 50000, 50000, 9, 'KZT', 'Ayazhan Yeslambek - Student ID 253610'),
    ('Cash', 'food', 2500, 2500, 8, 'KZT', 'Lunch'),
    ('Cash', 'transport', 500, 500, 7, 'KZT', 'Bus ticket'),
    ('Kaspi Gold', 'rent', 12000, 12000, 6, 'KZT', 'Clothes'),
    ('Kaspi Gold', 'health', 8000, 8000, 5, 'KZT', 'Books'),
    ('Cash', 'entertainment', 3500, 3500, 4, 'KZT', 'Cinema'),
    ('USD Account', 'freelance', 100, 50000, 3, 'USD', 'Freelance payment'),
    ('EUR Account', 'rent', 20, 11000, 2, 'EUR', 'Online purchase'),
    ('Savings', 'freelance', 10000, 10000, 1, 'KZT', 'Deposit interest')
) AS v (
    account_name,
    category_name,
    amount,
    amount_kzt,
    days_ago,
    currency,
    note
)
JOIN accounts a ON a.name = v.account_name
JOIN categories c ON c.name = v.category_name
WHERE NOT EXISTS (
    SELECT 1
    FROM transactions t
    WHERE t.note = v.note
      AND t.account_id = a.id
      AND t.category_id = c.id
);

COMMIT;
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
    ('Salary', 'income'),
    ('Scholarship', 'income'),
    ('Other Income', 'income'),
    ('Food', 'expense'),
    ('Transport', 'expense'),
    ('Shopping', 'expense'),
    ('Education', 'expense'),
    ('Entertainment', 'expense')
ON CONFLICT (name) DO NOTHING;

INSERT INTO transactions (
    account_id,
    category_id,
    amount,
    amount_kzt,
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
    c.type,
    CURRENT_DATE - v.days_ago,
    v.currency,
    v.note
FROM (
    VALUES
    ('Kaspi Gold', 'Salary', 150000, 150000, 10, 'KZT', 'Monthly salary'),
    ('Kaspi Gold', 'Scholarship', 50000, 50000, 9, 'KZT', 'Ayazhan Yeslambek - Student ID 253610'),
    ('Cash', 'Food', 2500, 2500, 8, 'KZT', 'Lunch'),
    ('Cash', 'Transport', 500, 500, 7, 'KZT', 'Bus ticket'),
    ('Kaspi Gold', 'Shopping', 12000, 12000, 6, 'KZT', 'Clothes'),
    ('Kaspi Gold', 'Education', 8000, 8000, 5, 'KZT', 'Books'),
    ('Cash', 'Entertainment', 3500, 3500, 4, 'KZT', 'Cinema'),
    ('USD Account', 'Other Income', 100, 50000, 3, 'USD', 'Freelance payment'),
    ('EUR Account', 'Shopping', 20, 11000, 2, 'EUR', 'Online purchase'),
    ('Savings', 'Other Income', 10000, 10000, 1, 'KZT', 'Deposit interest')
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
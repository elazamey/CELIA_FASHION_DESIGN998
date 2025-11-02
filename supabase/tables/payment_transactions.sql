CREATE TABLE payment_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id TEXT UNIQUE NOT NULL,
    order_id TEXT NOT NULL,
    user_id UUID,
    amount DECIMAL(10,2) NOT NULL,
    currency TEXT DEFAULT 'SAR',
    payment_method TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    card_last_four TEXT,
    card_brand TEXT,
    gateway_name TEXT,
    gateway_transaction_id TEXT,
    gateway_response JSONB,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
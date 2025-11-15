-- Chat System Database Schema for Supabase
-- This extends the existing database schema with chat functionality

-- Create conversations table
CREATE TABLE IF NOT EXISTS conversations (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    buyer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    seller_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true,
    last_message_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_message_preview TEXT,
    buyer_unread_count INTEGER DEFAULT 0,
    seller_unread_count INTEGER DEFAULT 0,
    
    -- Ensure unique conversation per listing between buyer and seller
    UNIQUE(listing_id, buyer_id, seller_id)
);

-- Create messages table
CREATE TABLE IF NOT EXISTS messages (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    message_type VARCHAR(20) DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'system')),
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- For image messages
    image_url TEXT,
    image_path TEXT
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_conversations_listing_id ON conversations(listing_id);
CREATE INDEX IF NOT EXISTS idx_conversations_buyer_id ON conversations(buyer_id);
CREATE INDEX IF NOT EXISTS idx_conversations_seller_id ON conversations(seller_id);
CREATE INDEX IF NOT EXISTS idx_conversations_updated_at ON conversations(updated_at);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at);
CREATE INDEX IF NOT EXISTS idx_messages_is_read ON messages(is_read);

-- Create updated_at trigger function (if not exists)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_conversations_updated_at 
    BEFORE UPDATE ON conversations 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_messages_updated_at 
    BEFORE UPDATE ON messages 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create function to update conversation when new message is added
CREATE OR REPLACE FUNCTION update_conversation_on_message()
RETURNS TRIGGER AS $$
BEGIN
    -- Update conversation's last_message_at and last_message_preview
    UPDATE conversations 
    SET 
        last_message_at = NEW.created_at,
        last_message_preview = CASE 
            WHEN LENGTH(NEW.content) > 100 THEN LEFT(NEW.content, 100) || '...'
            ELSE NEW.content
        END,
        updated_at = NOW()
    WHERE id = NEW.conversation_id;
    
    -- Update unread counts
    UPDATE conversations 
    SET 
        buyer_unread_count = (
            SELECT COUNT(*) 
            FROM messages 
            WHERE conversation_id = NEW.conversation_id 
            AND sender_id != conversations.buyer_id 
            AND is_read = false
        ),
        seller_unread_count = (
            SELECT COUNT(*) 
            FROM messages 
            WHERE conversation_id = NEW.conversation_id 
            AND sender_id != conversations.seller_id 
            AND is_read = false
        )
    WHERE id = NEW.conversation_id;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for message updates
CREATE TRIGGER update_conversation_on_new_message
    AFTER INSERT ON messages
    FOR EACH ROW EXECUTE FUNCTION update_conversation_on_message();

-- Create function to mark messages as read
CREATE OR REPLACE FUNCTION mark_messages_as_read(
    p_conversation_id UUID,
    p_user_id UUID
)
RETURNS VOID AS $$
BEGIN
    -- Mark messages as read
    UPDATE messages 
    SET is_read = true 
    WHERE conversation_id = p_conversation_id 
    AND sender_id != p_user_id 
    AND is_read = false;
    
    -- Update unread counts
    UPDATE conversations 
    SET 
        buyer_unread_count = (
            SELECT COUNT(*) 
            FROM messages 
            WHERE conversation_id = p_conversation_id 
            AND sender_id != conversations.buyer_id 
            AND is_read = false
        ),
        seller_unread_count = (
            SELECT COUNT(*) 
            FROM messages 
            WHERE conversation_id = p_conversation_id 
            AND sender_id != conversations.seller_id 
            AND is_read = false
        )
    WHERE id = p_conversation_id;
END;
$$ language 'plpgsql';

-- Enable RLS
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies for conversations
CREATE POLICY "Users can view their own conversations" ON conversations
    FOR SELECT USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

CREATE POLICY "Users can create conversations" ON conversations
    FOR INSERT WITH CHECK (auth.uid() = buyer_id);

CREATE POLICY "Users can update their own conversations" ON conversations
    FOR UPDATE USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

-- RLS Policies for messages
CREATE POLICY "Users can view messages in their conversations" ON messages
    FOR SELECT USING (
        conversation_id IN (
            SELECT id FROM conversations 
            WHERE buyer_id = auth.uid() OR seller_id = auth.uid()
        )
    );

CREATE POLICY "Users can create messages in their conversations" ON messages
    FOR INSERT WITH CHECK (
        conversation_id IN (
            SELECT id FROM conversations 
            WHERE buyer_id = auth.uid() OR seller_id = auth.uid()
        ) AND sender_id = auth.uid()
    );

CREATE POLICY "Users can update their own messages" ON messages
    FOR UPDATE USING (sender_id = auth.uid());

-- Create function to get or create conversation
CREATE OR REPLACE FUNCTION get_or_create_conversation(
    p_listing_id UUID,
    p_buyer_id UUID
)
RETURNS UUID AS $$
DECLARE
    v_seller_id UUID;
    v_conversation_id UUID;
BEGIN
    -- Get seller ID from listing
    SELECT user_id INTO v_seller_id 
    FROM listings 
    WHERE id = p_listing_id;
    
    -- Check if conversation already exists
    SELECT id INTO v_conversation_id
    FROM conversations 
    WHERE listing_id = p_listing_id 
    AND buyer_id = p_buyer_id 
    AND seller_id = v_seller_id;
    
    -- Create conversation if it doesn't exist
    IF v_conversation_id IS NULL THEN
        INSERT INTO conversations (listing_id, buyer_id, seller_id)
        VALUES (p_listing_id, p_buyer_id, v_seller_id)
        RETURNING id INTO v_conversation_id;
    END IF;
    
    RETURN v_conversation_id;
END;
$$ language 'plpgsql';

-- Create function to get conversation participants
CREATE OR REPLACE FUNCTION get_conversation_participants(
    p_conversation_id UUID
)
RETURNS TABLE (
    user_id UUID,
    is_buyer BOOLEAN,
    is_seller BOOLEAN
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        c.buyer_id as user_id,
        true as is_buyer,
        false as is_seller
    FROM conversations c
    WHERE c.id = p_conversation_id
    
    UNION ALL
    
    SELECT 
        c.seller_id as user_id,
        false as is_buyer,
        true as is_seller
    FROM conversations c
    WHERE c.id = p_conversation_id;
END;
$$ language 'plpgsql';

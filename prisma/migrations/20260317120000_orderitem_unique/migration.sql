-- Add unique constraint to prevent duplicate items for same dish in same order
CREATE UNIQUE INDEX "OrderItem_orderId_dishId_key" ON "OrderItem"("orderId", "dishId");


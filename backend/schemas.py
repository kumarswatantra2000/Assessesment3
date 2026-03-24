from pydantic import BaseModel, ConfigDict
from typing import List, Optional
from datetime import datetime

class VendorBase(BaseModel):
    name: str
    contact: Optional[str] = None
    rating: Optional[float] = 0.0

class VendorCreate(VendorBase):
    pass

class Vendor(VendorBase):
    model_config = ConfigDict(from_attributes=True)
    id: int

class ProductBase(BaseModel):
    name: str
    sku: str
    unit_price: float
    stock_level: int = 0

class ProductCreate(ProductBase):
    pass

class Product(ProductBase):
    model_config = ConfigDict(from_attributes=True)
    id: int

class OrderItemBase(BaseModel):
    product_id: int
    quantity: int
    unit_price: float

class OrderItemCreate(OrderItemBase):
    pass

class OrderItem(OrderItemBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    purchase_order_id: int

class PurchaseOrderBase(BaseModel):
    reference_no: str
    vendor_id: int
    status: Optional[str] = "Pending"

class PurchaseOrderCreate(PurchaseOrderBase):
    items: List[OrderItemCreate]

class PurchaseOrder(PurchaseOrderBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    total_amount: float
    created_at: datetime
    items: List[OrderItem]
    vendor: Vendor

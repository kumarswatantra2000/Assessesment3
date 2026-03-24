
from fastapi import FastAPI, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from typing import List
import models, schemas, database, auth
from database import engine, get_db
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# Create tables in the database
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Purchase Order Management API")

# Setup CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Token(BaseModel):
    access_token: str
    token_type: str

# --- Authentication Endpoints ---
@app.post("/auth/google", response_model=Token)
async def login_with_google(token: dict):
    google_token = token.get('token')
    if not google_token:
        raise HTTPException(status_code=400, detail="Google token not provided")
    
    user_info = auth.verify_google_token(google_token)
    
    # Here you would typically find or create a user in your database
    # For this example, we'll just use the email from the token
    access_token = auth.create_access_token(data={"sub": user_info.email})
    return {"access_token": access_token, "token_type": "bearer"}

# --- Business Logic ---

def calculate_total_amount(items: List[schemas.OrderItemCreate]) -> float:
    """
    Business Logic: Implement a "Calculate Total" function that automatically 
    applies a 5% tax and updates the Total Amount based on the items added to the PO.
    """
    subtotal = sum(item.unit_price * item.quantity for item in items)
    tax_rate = 0.05 # 5% tax
    total_with_tax = subtotal * (1 + tax_rate)
    return round(total_with_tax, 2)

# --- API Endpoints ---

@app.get("/")
def read_root():
    return {"message": "Purchase Order Management API is running"}

# Vendors
@app.get("/vendors/", response_model=List[schemas.Vendor], dependencies=[Depends(auth.get_current_user)])
def get_vendors(db: Session = Depends(get_db)):
    return db.query(models.Vendor).all()

@app.post("/vendors/", response_model=schemas.Vendor, dependencies=[Depends(auth.get_current_user)])
def create_vendor(vendor: schemas.VendorCreate, db: Session = Depends(get_db)):
    db_vendor = models.Vendor(**vendor.model_dump())
    db.add(db_vendor)
    db.commit()
    db.refresh(db_vendor)
    return db_vendor

# Products
@app.get("/products/", response_model=List[schemas.Product], dependencies=[Depends(auth.get_current_user)])
def get_products(db: Session = Depends(get_db)):
    return db.query(models.Product).all()

@app.post("/products/", response_model=schemas.Product, dependencies=[Depends(auth.get_current_user)])
def create_product(product: schemas.ProductCreate, db: Session = Depends(get_db)):
    db_product = models.Product(**product.model_dump())
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product

# Purchase Orders
@app.get("/purchase-orders/", response_model=List[schemas.PurchaseOrder], dependencies=[Depends(auth.get_current_user)])
def get_purchase_orders(db: Session = Depends(get_db)):
    return db.query(models.PurchaseOrder).options(joinedload(models.PurchaseOrder.vendor)).order_by(models.PurchaseOrder.created_at.desc()).all()

@app.get("/purchase-orders/{po_id}", response_model=schemas.PurchaseOrder, dependencies=[Depends(auth.get_current_user)])
def get_purchase_order(po_id: int, db: Session = Depends(get_db)):
    db_po = db.query(models.PurchaseOrder).filter(models.PurchaseOrder.id == po_id).first()
    if db_po is None:
        raise HTTPException(status_code=404, detail="Purchase Order not found")
    return db_po

@app.post("/purchase-orders/", response_model=schemas.PurchaseOrder, dependencies=[Depends(auth.get_current_user)])
def create_purchase_order(po: schemas.PurchaseOrderCreate, db: Session = Depends(get_db)):
    # Calculate Total with 5% Tax
    total_amount = calculate_total_amount(po.items)
    
    # Create the PO record
    db_po = models.PurchaseOrder(
        reference_no=po.reference_no,
        vendor_id=po.vendor_id,
        status=po.status,
        total_amount=total_amount
    )
    db.add(db_po)
    db.commit()
    db.refresh(db_po)
    
    # Add items to the PO
    for item in po.items:
        db_item = models.OrderItem(
            purchase_order_id=db_po.id,
            product_id=item.product_id,
            quantity=item.quantity,
            unit_price=item.unit_price
        )
        db.add(db_item)
    
    db.commit()
    db.refresh(db_po)
    return db_po

# Seed some data if database is empty
@app.post("/seed/")
def seed_data(db: Session = Depends(get_db)):
    if db.query(models.Vendor).count() == 0:
        v1 = models.Vendor(name="Global Tech Solutions", contact="contact@globaltech.com", rating=4.5)
        v2 = models.Vendor(name="Office Supplies Inc", contact="sales@officesupplies.com", rating=4.2)
        db.add_all([v1, v2])
        db.commit()
    
    if db.query(models.Product).count() == 0:
        p1 = models.Product(name="Laptop Pro", sku="LP001", unit_price=1200, stock_level=50)
        p2 = models.Product(name="Monitor 27\"", sku="MN002", unit_price=300, stock_level=100)
        p3 = models.Product(name="Keyboard Mechanical", sku="KB003", unit_price=80, stock_level=200)
        db.add_all([p1, p2, p3])
        db.commit()
    
    return {"message": "Data seeded successfully"}

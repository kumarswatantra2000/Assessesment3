
from sqlalchemy.orm import Session
import os
import sys
from dotenv import load_dotenv

# Add backend directory to sys.path
sys.path.append(os.path.join(os.getcwd(), 'backend'))

# Load .env from backend folder
load_dotenv(os.path.join(os.getcwd(), 'backend', '.env'))

from database import SessionLocal, engine
import models
import datetime

def insert_data():
    db: Session = SessionLocal()
    try:
        # 1. Seed Vendors if not exists
        if db.query(models.Vendor).count() == 0:
            v1 = models.Vendor(name="Global Tech Solutions", contact="contact@globaltech.com", rating=4.5)
            v2 = models.Vendor(name="Office Supplies Inc", contact="sales@officesupplies.com", rating=4.2)
            v3 = models.Vendor(name="ElectroWorld", contact="support@electroworld.com", rating=4.8)
            db.add_all([v1, v2, v3])
            db.commit()
            print("Vendors seeded.")

        # 2. Seed Products if not exists
        if db.query(models.Product).count() == 0:
            p1 = models.Product(name="Laptop Pro", sku="LP001", unit_price=1200, stock_level=50)
            p2 = models.Product(name="Monitor 27\"", sku="MN002", unit_price=300, stock_level=100)
            p3 = models.Product(name="Keyboard Mechanical", sku="KB003", unit_price=80, stock_level=200)
            p4 = models.Product(name="Mouse Wireless", sku="MS004", unit_price=40, stock_level=150)
            db.add_all([p1, p2, p3, p4])
            db.commit()
            print("Products seeded.")

        # 3. Insert a Sample Purchase Order
        vendor = db.query(models.Vendor).first()
        product1 = db.query(models.Product).filter(models.Product.sku == "LP001").first()
        product2 = db.query(models.Product).filter(models.Product.sku == "MN002").first()

        if vendor and product1 and product2:
            # Calculate total with 5% tax
            subtotal = (product1.unit_price * 1) + (product2.unit_price * 2)
            total_with_tax = round(subtotal * 1.05, 2)

            new_po = models.PurchaseOrder(
                reference_no=f"PO-SAMPLE-{datetime.datetime.now().strftime('%Y%m%d%H%M%S')}",
                vendor_id=vendor.id,
                total_amount=total_with_tax,
                status="Pending",
                created_at=datetime.datetime.utcnow()
            )
            db.add(new_po)
            db.commit()
            db.refresh(new_po)

            # Add items
            item1 = models.OrderItem(
                purchase_order_id=new_po.id,
                product_id=product1.id,
                quantity=1,
                unit_price=product1.unit_price
            )
            item2 = models.OrderItem(
                purchase_order_id=new_po.id,
                product_id=product2.id,
                quantity=2,
                unit_price=product2.unit_price
            )
            db.add_all([item1, item2])
            db.commit()
            print(f"Sample Purchase Order {new_po.reference_no} created.")

    except Exception as e:
        print(f"Error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    insert_data()

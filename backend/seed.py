from datetime import date
from sqlalchemy import select

from database import Base, engine, SessionLocal
from models import Product


# --------------------------------------------------
# Helper: compute stock status
# --------------------------------------------------
def compute_stock_status(stock_qty: int, reorder_level: int) -> str:
    if stock_qty <= 0:
        return "Out of Stock"
    if stock_qty <= reorder_level:
        return "Low Stock"
    return "In Stock"


# --------------------------------------------------
# Initialize DB
# --------------------------------------------------
Base.metadata.create_all(bind=engine)
db = SessionLocal()

try:
    # Clear existing records (safe for demo / assignment)
    db.execute(select(Product))  # ensure table exists
    db.query(Product).delete()
    db.commit()

    # --------------------------------------------------
    # Sample Products
    # --------------------------------------------------
    products = [
        {
            "sku": "ELEC-001",
            "productName": "Wireless Mouse",
            "description": "2.4GHz wireless mouse with USB receiver",
            "category": "Electronics",
            "supplier": "TechWorld",
            "costPrice": 300,
            "sellingPrice": 499,
            "stockQuantity": 50,
            "reorderLevel": 10,
            "location": "A1-Shelf-01",
            "lastRestocked": date.today(),
        },
        {
            "sku": "FURN-002",
            "productName": "Office Chair",
            "description": "Ergonomic office chair with lumbar support",
            "category": "Furniture",
            "supplier": "ComfortSeats",
            "costPrice": 2500,
            "sellingPrice": 3999,
            "stockQuantity": 5,
            "reorderLevel": 8,
            "location": "B2-Shelf-03",
            "lastRestocked": date.today(),
        },
        {
            "sku": "FOOD-010",
            "productName": "Instant Noodles (Pack of 12)",
            "description": "Ready-to-cook instant noodles",
            "category": "Food",
            "supplier": "QuickBite Foods",
            "costPrice": 120,
            "sellingPrice": 199,
            "stockQuantity": 0,
            "reorderLevel": 20,
            "location": "C1-Shelf-02",
            "lastRestocked": date.today(),
        },
        {
            "sku": "STAT-005",
            "productName": "A4 Notebook",
            "description": "200 pages ruled A4 notebook",
            "category": "Stationery",
            "supplier": "PaperPlus",
            "costPrice": 70,
            "sellingPrice": 120,
            "stockQuantity": 120,
            "reorderLevel": 30,
            "location": "D3-Shelf-01",
            "lastRestocked": date.today(),
        },
    ]

    # --------------------------------------------------
    # Insert Data
    # --------------------------------------------------
    for p in products:
        status = compute_stock_status(p["stockQuantity"], p["reorderLevel"])

        product = Product(
            sku=p["sku"],
            productName=p["productName"],
            description=p["description"],
            category=p["category"],
            supplier=p["supplier"],
            costPrice=p["costPrice"],
            sellingPrice=p["sellingPrice"],
            stockQuantity=p["stockQuantity"],
            reorderLevel=p["reorderLevel"],
            stockStatus=status,
            location=p["location"],
            lastRestocked=p["lastRestocked"],
        )

        db.add(product)

    db.commit()
    print("✅ Sample inventory data inserted successfully.")

except Exception as e:
    db.rollback()
    print("❌ Error while seeding data:", e)

finally:
    db.close()

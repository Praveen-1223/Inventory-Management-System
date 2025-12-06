from sqlalchemy import Column, Integer, String, Float, Date, DateTime
from sqlalchemy.sql import func
from database import Base


class Product(Base):
    __tablename__ = "products"

    # -----------------------------
    # Primary Key
    # -----------------------------
    id = Column(Integer, primary_key=True, index=True)

    # -----------------------------
    # Core Product Fields
    # -----------------------------
    sku = Column(String(100), unique=True, nullable=False)
    productName = Column(String(255), nullable=False)
    description = Column(String(500), nullable=False)
    category = Column(String(100), nullable=False)   # Electronics / Furniture / Clothing / Food / Stationery
    supplier = Column(String(255), nullable=True)

    # -----------------------------
    # Pricing
    # -----------------------------
    costPrice = Column(Float, default=0.0)
    sellingPrice = Column(Float, default=0.0)

    # -----------------------------
    # Inventory
    # -----------------------------
    stockQuantity = Column(Integer, default=0)
    reorderLevel = Column(Integer, default=0)
    stockStatus = Column(String(50), default="In Stock")  # In Stock / Low Stock / Out of Stock

    # -----------------------------
    # Logistics
    # -----------------------------
    location = Column(String(255), nullable=True)
    lastRestocked = Column(Date, nullable=True)

    # -----------------------------
    # Timestamps
    # -----------------------------
    createdAt = Column(DateTime(timezone=True), server_default=func.now())
    updatedAt = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )

    def to_dict(self):
        """
        Convert ORM object to JSON-serializable dictionary
        """
        return {
            "id": self.id,
            "sku": self.sku,
            "productName": self.productName,
            "description": self.description,
            "category": self.category,
            "supplier": self.supplier,
            "costPrice": self.costPrice,
            "sellingPrice": self.sellingPrice,
            "stockQuantity": self.stockQuantity,
            "reorderLevel": self.reorderLevel,
            "stockStatus": self.stockStatus,
            "location": self.location,
            "lastRestocked": self.lastRestocked.isoformat() if self.lastRestocked else None,
            "createdAt": self.createdAt.isoformat() if self.createdAt else None,
            "updatedAt": self.updatedAt.isoformat() if self.updatedAt else None,
        }

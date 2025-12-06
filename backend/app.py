from flask import Flask, jsonify, request
from flask_cors import CORS
from sqlalchemy import select
from datetime import datetime

from database import Base, engine, SessionLocal
from models import Product

app = Flask(__name__)
CORS(app)

# Create tables
Base.metadata.create_all(bind=engine)


# --------------------------------------------------
# Utility functions
# --------------------------------------------------
def compute_stock_status(stock_qty, reorder_level):
    if stock_qty <= 0:
        return "Out of Stock"
    if stock_qty <= reorder_level:
        return "Low Stock"
    return "In Stock"


def get_db():
    db = SessionLocal()
    try:
        return db
    except:
        db.close()


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"}), 200


# --------------------------------------------------
# GET all products (search + filters)
# --------------------------------------------------
@app.route("/api/products", methods=["GET"])
def get_products():
    db = get_db()

    search = request.args.get("search", "").lower()
    category = request.args.get("category", "")
    stock_status = request.args.get("stockStatus", "")

    products = db.execute(select(Product)).scalars().all()
    result = []

    for p in products:
        if search and search not in p.productName.lower() and search not in p.sku.lower():
            continue
        if category and p.category != category:
            continue
        if stock_status and p.stockStatus != stock_status:
            continue
        result.append(p.to_dict())

    db.close()
    return jsonify(result), 200


# --------------------------------------------------
# GET low stock products
# --------------------------------------------------
@app.route("/api/products/low-stock", methods=["GET"])
def low_stock():
    db = get_db()
    products = db.execute(select(Product)).scalars().all()

    result = [
        p.to_dict()
        for p in products
        if p.stockStatus in ("Low Stock", "Out of Stock")
    ]

    db.close()
    return jsonify(result), 200


# --------------------------------------------------
# GET single product
# --------------------------------------------------
@app.route("/api/products/<int:pid>", methods=["GET"])
def get_product(pid):
    db = get_db()
    product = db.get(Product, pid)

    if not product:
        db.close()
        return jsonify({"message": "Product not found"}), 404

    db.close()
    return jsonify(product.to_dict()), 200


# --------------------------------------------------
# CREATE product
# --------------------------------------------------
@app.route("/api/products", methods=["POST"])
def create_product():
    data = request.get_json()
    db = get_db()

    # Required fields
    for field in ["sku", "productName", "description", "category"]:
        if not data.get(field):
            return jsonify({"message": f"{field} is required"}), 400

    # Unique SKU check
    if db.execute(select(Product).where(Product.sku == data["sku"])).scalar():
        return jsonify({"message": "SKU must be unique"}), 400

    stock_qty = int(data.get("stockQuantity", 0))
    reorder_lvl = int(data.get("reorderLevel", 0))

    status = compute_stock_status(stock_qty, reorder_lvl)

    last_restocked = None
    if data.get("lastRestocked"):
        last_restocked = datetime.fromisoformat(data["lastRestocked"]).date()

    product = Product(
        sku=data["sku"],
        productName=data["productName"],
        description=data["description"],
        category=data["category"],
        supplier=data.get("supplier", ""),
        costPrice=float(data.get("costPrice", 0)),
        sellingPrice=float(data.get("sellingPrice", 0)),
        stockQuantity=stock_qty,
        reorderLevel=reorder_lvl,
        stockStatus=status,
        location=data.get("location", ""),
        lastRestocked=last_restocked
    )

    db.add(product)
    db.commit()
    db.refresh(product)
    db.close()

    return jsonify(product.to_dict()), 201


# --------------------------------------------------
# UPDATE product
# --------------------------------------------------
@app.route("/api/products/<int:pid>", methods=["PUT"])
def update_product(pid):
    db = get_db()
    product = db.get(Product, pid)

    if not product:
        db.close()
        return jsonify({"message": "Product not found"}), 404

    data = request.get_json()

    product.sku = data.get("sku", product.sku)
    product.productName = data.get("productName", product.productName)
    product.description = data.get("description", product.description)
    product.category = data.get("category", product.category)
    product.supplier = data.get("supplier", product.supplier)
    product.costPrice = float(data.get("costPrice", product.costPrice))
    product.sellingPrice = float(data.get("sellingPrice", product.sellingPrice))
    product.stockQuantity = int(data.get("stockQuantity", product.stockQuantity))
    product.reorderLevel = int(data.get("reorderLevel", product.reorderLevel))
    product.location = data.get("location", product.location)

    if data.get("lastRestocked"):
        product.lastRestocked = datetime.fromisoformat(data["lastRestocked"]).date()

    product.stockStatus = compute_stock_status(
        product.stockQuantity, product.reorderLevel
    )

    db.commit()
    db.refresh(product)
    db.close()

    return jsonify(product.to_dict()), 200


# --------------------------------------------------
# DELETE product
# --------------------------------------------------
@app.route("/api/products/<int:pid>", methods=["DELETE"])
def delete_product(pid):
    db = get_db()
    product = db.get(Product, pid)

    if not product:
        db.close()
        return jsonify({"message": "Product not found"}), 404

    db.delete(product)
    db.commit()
    db.close()

    return jsonify({"message": "Product deleted"}), 200


if __name__ == "__main__":
    app.run(debug=True)

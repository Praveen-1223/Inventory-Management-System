from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# -------------------------------------------------------------------
# Database configuration
# -------------------------------------------------------------------
# Using SQLite for simplicity (perfect for 2-hour assignment).
# Can be switched to MySQL/PostgreSQL easily.
# Example for MySQL:
# DATABASE_URL = "mysql+pymysql://username:password@localhost/inventory_db"
# -------------------------------------------------------------------

DATABASE_URL = "sqlite:///inventory.db"

# Create SQLAlchemy engine
engine = create_engine(
    DATABASE_URL,
    echo=False,          # Set to True if you want SQL logs
    future=True
)

# Session factory
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

# Base class for all ORM models
Base = declarative_base()

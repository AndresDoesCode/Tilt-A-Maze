from main import db
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy import JSON
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy import ForeignKey, DateTime, func
from datetime import datetime


class User(db.Model):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    username: Mapped[str] = mapped_column(nullable=False, unique=True)
    password: Mapped[str] = mapped_column(nullable=False)

class Level(db.Model):
    __tablename__ = "levels"

    id: Mapped[int] = mapped_column(primary_key=True)
    level_number: Mapped[int] = mapped_column(nullable=False, unique=True)
    layout: Mapped[list] = mapped_column(
        JSONB().with_variant(JSON(), "sqlite"), nullable=False
    )
    num_rows: Mapped[int] = mapped_column(nullable=False)
    num_cols: Mapped[int] = mapped_column(nullable=False)

    def to_dict(self):
        return {
            "id": self.id,
            "level_number": self.level_number,
            "layout": self.layout,
            "num_rows": self.num_rows,
            "num_cols": self.num_cols
        }

class Unlocked(db.Model):
    __tablename__ = "unlocked"

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    level_id: Mapped[int] = mapped_column(
        ForeignKey("levels.id", ondelete="CASCADE"), primary_key=True
    )

    level_number: Mapped[int] = mapped_column(
        ForeignKey("levels.level_number", onupdate="CASCADE", ondelete="CASCADE")
    )

    unlocked_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    def to_dict(self):
        return {
            "user_id": self.user_id,
            "level_id": self.level_id,
            "level_number": self.level_number,
            "unlocked_at": self.unlocked_at.isoformat()
        }

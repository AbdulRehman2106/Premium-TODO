"""initial

Revision ID: af41a0520ced
Revises:
Create Date: 2026-06-19 20:57:00.395180

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'af41a0520ced'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema — derive every table from the live SQLModel metadata so the
    migration can never drift from `app/models.py`."""
    import sys, os
    sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..'))
    from app.models import SQLModel
    SQLModel.metadata.create_all(bind=op.get_bind())


def downgrade() -> None:
    """Downgrade schema — drop tables in dependency order."""
    op.drop_table('taskcomment')
    op.drop_table('chatmessage')
    op.drop_table('rate_limit_entry')
    op.drop_table('tokenblacklist')
    op.drop_table('apikey')
    op.drop_table('otp')
    op.drop_table('notification')
    op.drop_table('task')
    op.drop_table('teammember')
    op.drop_table('team')
    op.drop_table('project')
    op.drop_table('chatsession')
    op.drop_table('user')

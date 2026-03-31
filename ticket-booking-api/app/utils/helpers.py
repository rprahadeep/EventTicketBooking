from typing import Any


def stringify_object_id(document: dict[str, Any] | None) -> dict[str, Any] | None:
    if not document or "_id" not in document:
        return document
    document["id"] = str(document.pop("_id"))
    return document

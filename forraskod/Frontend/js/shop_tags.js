// ./js/shop_tag.js

Stamp.initTagManager({
    selectQuery:   "SHOP_TAGS_SELECT",
    updateQuery:   "SHOP_TAGS_UPDATE",
    parentIdParam: "@shop_id",
    prefix:        "stag",
    headerId:      "shopNameHeader",
    defaultLabel:  "Üzlet ID:",
    missingIdText: "Hiányzó üzlet azonosító!"
});

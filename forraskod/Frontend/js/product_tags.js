// ./js/product_tags.js

Stamp.initTagManager({
    selectQuery:   "ITEM_TAGS_SELECT",
    updateQuery:   "ITEM_TAGS_UPDATE",
    parentIdParam: "@item_id",
    prefix:        "itag",
    headerId:      "itemNameHeader",
    defaultLabel:  "Jármű ID:",
    missingIdText: "Hiányzó járműazonosító!"
});

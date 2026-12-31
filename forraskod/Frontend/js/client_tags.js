// ./js/client_tags.js

Stamp.initTagManager({
    selectQuery:   "CLIENT_TAGS_SELECT",
    updateQuery:   "CLIENT_TAGS_UPDATE",
    parentIdParam: "@cli_id",
    prefix:        "ctag",
    headerId:      "clientNameHeader",
    defaultLabel:  "Ügyfél ID:",
    missingIdText: "Hiányzó ügyfél azonosító!"
});

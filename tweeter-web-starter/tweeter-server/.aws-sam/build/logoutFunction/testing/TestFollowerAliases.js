"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const FollowDAO_1 = require("../dao/classes/FollowDAO");
async function main() {
    const dao = new FollowDAO_1.FollowDAO();
    const [aliases, hasMore] = await dao.getPageOfFollowerAliases("@daisy", 5, null);
    console.log(aliases);
    console.log("Has more:", hasMore);
    const lastAlias = aliases[aliases.length - 1];
    const [nextAliases, hasMorePages] = await dao.getPageOfFollowerAliases("@daisy", 5, lastAlias);
    console.log(nextAliases);
    console.log("Has more:", hasMorePages);
}
main();

import { FollowDAO } from "../dao/classes/FollowDAO";

async function main() {
    const dao = new FollowDAO();

    const [aliases, hasMore] =
        await dao.getPageOfFollowerAliases("@daisy", 5, null);

    console.log(aliases);
    console.log("Has more:", hasMore);

    const lastAlias = aliases[aliases.length - 1];

    const [nextAliases, hasMorePages] =
        await dao.getPageOfFollowerAliases("@daisy", 5, lastAlias);

    console.log(nextAliases);
    console.log("Has more:", hasMorePages);
}

main();
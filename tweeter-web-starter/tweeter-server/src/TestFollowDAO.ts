import { FollowDAO } from "./dao/classes/FollowDAO";

async function testFollow(dao: FollowDAO) {
    await dao.follow(
        "@john",
        "John Doe",
        "Test User",
        "@test"
    );

    console.log("John successfully followed Test!");
}

async function testIsFollower(dao: FollowDAO) {
    const isFollowing = await dao.isFollower(
        "@john",
        "@test"
    );

    console.log("Is John following Test?", isFollowing);
}

async function testGetFollowerCount(dao: FollowDAO) {
    const count = await dao.getFollowerCount("@test");

    console.log("Test's follower count:", count);
}

async function testGetFolloweeCount(dao: FollowDAO) {
    const count = await dao.getFolloweeCount("@john");

    console.log("John's followee count:", count);
}

async function testDuplicateFollow(dao: FollowDAO) {
    try {
        await dao.follow(
            "@john",
            "John Doe",
            "Test User",
            "@test"
        );

        console.log("FAIL: Duplicate follow was allowed");
    } catch (error) {
        if (error instanceof Error &&
            error.name === "ConditionalCheckFailedException") {
            console.log("PASS: Duplicate follow was rejected");
        } else {
            throw error;
        }
    }
}

async function testUnfollow(dao: FollowDAO) {
    await dao.unfollow("@john", "@test");

    console.log("John successfully unfollowed Test!");
}

async function testDuplicateUnfollow(dao: FollowDAO) {
    try {
        await dao.unfollow("@john", "@test");

        console.log("FAIL: Duplicate unfollow was allowed");
    } catch (error) {
        if (error instanceof Error &&
            error.name === "ConditionalCheckFailedException") {
            console.log("PASS: Duplicate unfollow was rejected");
        } else {
            throw error;
        }
    }
}

async function main() {
    const dao = new FollowDAO();

    console.log("--- Before following ---");
    await testIsFollower(dao);
    await testGetFollowerCount(dao);
    await testGetFolloweeCount(dao);

    console.log("\n--- Following ---");
    await testFollow(dao);
    await testIsFollower(dao);
    await testGetFollowerCount(dao);
    await testGetFolloweeCount(dao);

    console.log("\n--- Following Again ---");
    await testDuplicateFollow(dao);

    console.log("\n--- Unfollowing ---");
    await testUnfollow(dao);
    await testIsFollower(dao);
    await testGetFollowerCount(dao);
    await testGetFolloweeCount(dao);

    console.log("\n--- Unfollowing Again ---");
    await testDuplicateUnfollow(dao);
}

main().catch(console.error);
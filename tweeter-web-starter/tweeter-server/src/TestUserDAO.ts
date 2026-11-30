import { UserDAO } from "./dao/classes/UserDAO";

async function main() {
    const dao = new UserDAO();

    const user = await dao.getUserByAlias("@test");

    console.log("Retrieved user:");
    console.log(user);

    const missingUser = await dao.getUserByAlias("@doesnotexist");

    console.log("Missing user:");
    console.log(missingUser);

    
}

main();
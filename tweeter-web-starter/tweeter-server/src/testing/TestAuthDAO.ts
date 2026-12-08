import { AuthDAO } from ".././dao/classes/AuthDAO";

async function testGetAliasFromAuth(dao : AuthDAO, token: string) 
{
    console.log("Test get alias from auth:")
    const alias = await dao.getAliasFromAuthtoken(token);
    console.log(alias)
}
async function testCreateAuth(dao: AuthDAO) {
    console.log("Test create auth:")
    const token = await dao.createAuthToken("@john")
    console.log(token);
    return token;
}
async function testDeleteAuth(dao: AuthDAO, token: string) {
    console.log("Test Delete Auth: ")
    await dao.deleteAuth(token);
    const alias = await dao.getAliasFromAuthtoken(token);
    console.log(alias); //should be nothing
}

async function main()
{
    const dao = new AuthDAO();
    const token = await testCreateAuth(dao);
    await testGetAliasFromAuth(dao, token)
    await testDeleteAuth(dao, token)

}

main();
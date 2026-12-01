import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { Status, User } from "tweeter-shared";
import { DynamoDBDocumentClient, QueryCommand } from "@aws-sdk/lib-dynamodb";

export abstract class BaseStatusDAO {

    protected readonly client =
        DynamoDBDocumentClient.from(
            new DynamoDBClient({ region: "us-east-2" })
        );

    constructor(
        protected readonly tableName: string,
        protected readonly partitionKey: string
    ) {}
    protected async getMoreItems(userAlias: string, pageSize: number, lastItem: Status | null): Promise<[Status[], boolean]> 
    {
        const params = {
            TableName: this.tableName,
            KeyConditionExpression: `${this.partitionKey} = :alias`,
            ExpressionAttributeValues: {
                ":alias": userAlias
            },
            ScanIndexForward: false,
            Limit: pageSize,
            ExclusiveStartKey: lastItem === null
                ? undefined
                : {
                    [this.partitionKey]: userAlias,
                    timestamp: lastItem.timestamp
                }
        };
        try {
            const output = await this.client.send(new QueryCommand(params));
            const statuses: Status[] = [];

            for (const item of output.Items ?? []) {
                const user = new User(
                    item.first_name,
                    item.last_name,
                    item.author_alias ?? item.user_alias,
                    item.image_url
                );
                const status = new Status(
                    item.post,
                    user,
                    item.timestamp
                );
                statuses.push(status);
            }
            const hasMorePages = output.LastEvaluatedKey !== undefined;
            return [statuses, hasMorePages]
        }
        catch(error) {
            throw Error("Getting more items from" + this.tableName + " failed with: " + error);
        }
    }
}
import {DbStory} from "../../entity/DbStory";
import {StoryDAO} from "../StoryDAO";
import {DeleteCommand, DynamoDBDocumentClient, PutCommand, QueryCommand} from "@aws-sdk/lib-dynamodb";
import {DynamoDBClient} from "@aws-sdk/client-dynamodb";
import {DataPage} from "../../entity/DataPage";

export class DynamoDBStoryDAO implements StoryDAO {
    private readonly client = DynamoDBDocumentClient.from(new DynamoDBClient({region: "us-east-2"}));

    readonly tableName = "story";
    readonly attrs = {
        senderAlias: "senderAlias",
        timestamp: "timestamp",
        content: "content"
    };

    public async putStory(story: DbStory): Promise<void> {
        const params = {
            TableName: this.tableName,
            Item: {
                [this.attrs.senderAlias]: story.senderAlias,
                [this.attrs.timestamp]: story.timestamp,
                [this.attrs.content]: story.content
            }
        };

        await this.client.send(new PutCommand(params));
    }

    public async getPageOfStory(senderAlias: string, pageSize: number, lastStory: DbStory | undefined): Promise<DataPage<DbStory>> {
        const params = {
            TableName: this.tableName,
            KeyConditionExpression: this.attrs.senderAlias + " = :senderAlias",
            ExpressionAttributeValues: {
                ":senderAlias": senderAlias
            },
            Limit: pageSize,
            ScanIndexForward: false,
            ExclusiveStartKey: lastStory === undefined ? undefined : this.generateKey(lastStory)
        }

        const items: DbStory[] = [];
        const data = await this.client.send(new QueryCommand(params));
        const hasMorePages = data.LastEvaluatedKey !== undefined;

        data.Items?.forEach(item =>
            items.push(
                new DbStory(
                    item[this.attrs.senderAlias],
                    item[this.attrs.timestamp],
                    item[this.attrs.content]
                )
            )
        );

        return new DataPage<DbStory>(items, hasMorePages);
    }

    public async deleteStory(story: DbStory): Promise<void> {
        const params = {
            TableName: this.tableName,
            Key: this.generateKey(story)
        };

        await this.client.send(new DeleteCommand(params));
    }

    public generateKey(story: DbStory) {
        return {
            [this.attrs.senderAlias]: story.senderAlias,
            [this.attrs.timestamp]: story.timestamp
        };
    }
}
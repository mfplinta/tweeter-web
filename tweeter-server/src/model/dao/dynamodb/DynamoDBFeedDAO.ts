import {FeedDAO} from "../FeedDAO";
import {DbFeed} from "../../entity/DbFeed";
import {
    BatchWriteCommand, BatchWriteCommandInput, BatchWriteCommandOutput,
    DeleteCommand,
    DynamoDBDocumentClient,
    PutCommand,
    QueryCommand
} from "@aws-sdk/lib-dynamodb";
import {DynamoDBClient} from "@aws-sdk/client-dynamodb";
import {DataPage} from "../../entity/DataPage";
import {HTTP_EXCEPTIONS} from "tweeter-shared";
import {execSync} from "child_process";

export class DynamoDBFeedDAO implements FeedDAO {
    private readonly client = DynamoDBDocumentClient.from(new DynamoDBClient({region: "us-east-2"}));

    readonly tableName = "feed";
    readonly attrs = {
        receiverAlias: "receiverAlias",
        timestamp: "timestamp",
        senderAlias: "senderAlias",
        content: "content"
    };

    public async putFeed(feed: DbFeed): Promise<void> {
        const params = {
            TableName: this.tableName,
            Item: this.generateItem(feed)
        };

        await this.client.send(new PutCommand(params));
    }

    public async putFeeds(feeds: DbFeed[]): Promise<void> {
        if (feeds.length == 0) {
            console.log('Zero feeds to batch write');
            return;
        }

        const params = {
            RequestItems: {
                [this.tableName]: feeds.map(feed => this.createPutFeedRequest(feed))
            }
        }

        await this.client.send(new BatchWriteCommand(params)).then(async (resp) => {
            await this.putUnprocessedItems(resp, params, 0);
        }).catch(err => {
            throw new Error(HTTP_EXCEPTIONS.internalServerError + `Error while batchwriting feeds with params ${params}\n${err}`);
        });
    }

    private createPutFeedRequest(feed: DbFeed) {
        return {
            PutRequest: {
                Item: this.generateItem(feed)
            }
        };
    }

    private async putUnprocessedItems(resp: BatchWriteCommandOutput, params: BatchWriteCommandInput, attempts: number) {
        if (attempts > 1) console.log(attempts + 'th attempt starting');
        if (resp.UnprocessedItems != undefined) {
            let sec = 0.03;
            if (Object.keys(resp.UnprocessedItems).length > 0) {
                console.log(Object.keys(resp.UnprocessedItems[this.tableName]).length + ' unprocessed items');

                // @ts-ignore
                params.RequestItems = resp.UnprocessedItems;
                execSync('sleep ' + sec);
                if (sec < 10) sec += 0.1;
                await this.client.send(new BatchWriteCommand(params))
                    .then(async (innerResp) => {
                        if (innerResp.UnprocessedItems != undefined && Object.keys(innerResp.UnprocessedItems).length > 0) {
                            params.RequestItems = innerResp.UnprocessedItems;
                            ++attempts
                            await this.putUnprocessedItems(innerResp, params, attempts)
                        }
                    }).catch(err => {
                        console.log('Error while batch writing unprocessed items ' + err);
                    });

            }
        }
    }

    public async getPageOfFeed(receiverAlias: string, pageSize: number, lastFeed: DbFeed | undefined): Promise<DataPage<DbFeed>> {
        const params = {
            TableName: this.tableName,
            KeyConditionExpression: this.attrs.receiverAlias + " = :receiverAlias",
            ExpressionAttributeValues: {
                ":receiverAlias": receiverAlias
            },
            Limit: pageSize,
            ScanIndexForward: false,
            ExclusiveStartKey: lastFeed === undefined ? undefined : this.generateKey(lastFeed)
        }

        const items: DbFeed[] = [];
        const data = await this.client.send(new QueryCommand(params));
        const hasMorePages = data.LastEvaluatedKey !== undefined;

        data.Items?.forEach(item =>
            items.push(
                new DbFeed(
                    item[this.attrs.receiverAlias],
                    item[this.attrs.timestamp],
                    item[this.attrs.senderAlias],
                    item[this.attrs.content]
                )
            )
        );

        return new DataPage<DbFeed>(items, hasMorePages);
    }

    public async deleteFeed(feed: DbFeed): Promise<void> {
        const params = {
            TableName: this.tableName,
            Key: this.generateKey(feed)
        };

        await this.client.send(new DeleteCommand(params));
    }

    public generateKey(feed: DbFeed) {
        return {
            [this.attrs.receiverAlias]: feed.receiverAlias,
            [this.attrs.timestamp]: feed.timestamp
        };
    }

    private generateItem(feed: DbFeed) {
        return {
            [this.attrs.receiverAlias]: feed.receiverAlias,
            [this.attrs.timestamp]: feed.timestamp,
            [this.attrs.senderAlias]: feed.senderAlias,
            [this.attrs.content]: feed.content
        };
    }
}
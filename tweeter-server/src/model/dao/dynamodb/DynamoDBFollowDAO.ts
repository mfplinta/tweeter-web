import {FollowDAO} from "../FollowDAO";
import {DbFollow} from "../../entity/DbFollow";
import {
    BatchWriteCommand, BatchWriteCommandInput, BatchWriteCommandOutput,
    DeleteCommand,
    DynamoDBDocumentClient,
    GetCommand,
    PutCommand,
    QueryCommand,
    QueryCommandOutput, ScanCommand
} from "@aws-sdk/lib-dynamodb";
import {DynamoDBClient} from "@aws-sdk/client-dynamodb";
import {DataPage} from "../../entity/DataPage";
import {HTTP_EXCEPTIONS} from "tweeter-shared";
import {execSync} from "child_process";

export class DynamoDBFollowDAO implements FollowDAO {
    private readonly client = DynamoDBDocumentClient.from(new DynamoDBClient({region: "us-east-2"}));

    readonly tableName = "follow";
    readonly followeePartitionIndex = "followeePartitionIndex";
    readonly attrs = {
        followerAlias: "followerAlias",
        followeeAlias: "followeeAlias"
    };

    public async putFollow(follow: DbFollow): Promise<void> {
        const params = {
            TableName: this.tableName,
            Item: this.generateKey(follow.followerAlias, follow.followeeAlias)
        };

        await this.client.send(new PutCommand(params));
    }

    public async putFollows(follows: DbFollow[]) {
        if (follows.length == 0) {
            console.log('Zero followers to batch write');
            return;
        }

        const params = {
            RequestItems: {
                [this.tableName]: follows.map(follow => this.createPutFollowRequest(follow.followerAlias, follow.followeeAlias))
            }
        }

        await this.client.send(new BatchWriteCommand(params)).then(async (resp) => {
            await this.putUnprocessedItems(resp, params, 0);
        }).catch(err => {
            throw new Error(HTTP_EXCEPTIONS.internalServerError + `Error while batchwriting followers with params ${params}\n${err}`);
        });
    }

    private createPutFollowRequest(followerAlias: string, followeeAlias: string) {
        return {
            PutRequest: {
                Item: this.generateKey(followerAlias, followeeAlias)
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

    public async getPageOfFollowees(followerAlias: string, pageSize: number, lastFolloweeAlias: string | undefined): Promise<DataPage<DbFollow>> {
        const params = {
            KeyConditionExpression: this.attrs.followerAlias + " = :followerAlias",
            ExpressionAttributeValues: {
                ":followerAlias": followerAlias
            },
            TableName: this.tableName,
            Limit: pageSize,
            ExclusiveStartKey:
                lastFolloweeAlias === undefined
                    ? undefined
                    : this.generateKey(followerAlias, lastFolloweeAlias)
        };

        const data = await this.client.send(new QueryCommand(params));
        return this.getDataPage(data);
    }

    public async getPageOfFollowers(followeeAlias: string, pageSize: number, lastFollowerAlias: string | undefined): Promise<DataPage<DbFollow>> {
        const params = {
            KeyConditionExpression: this.attrs.followeeAlias + " = :followeeAlias",
            ExpressionAttributeValues: {
                ":followeeAlias": followeeAlias
            },
            TableName: this.tableName,
            IndexName: this.followeePartitionIndex,
            Limit: pageSize,
            ExclusiveStartKey:
                lastFollowerAlias === undefined
                    ? undefined
                    : this.generateKey(lastFollowerAlias, followeeAlias)
        };

        const data = await this.client.send(new QueryCommand(params));
        return this.getDataPage(data);
    }

    private async getDataPage(output: QueryCommandOutput): Promise<DataPage<DbFollow>> {
        const items: DbFollow[] = [];
        const hasMorePages = output.LastEvaluatedKey !== undefined;

        output.Items?.forEach(item =>
            items.push(
                new DbFollow(
                    item[this.attrs.followerAlias],
                    item[this.attrs.followeeAlias]
                )
            )
        );

        return new DataPage<DbFollow>(items, hasMorePages);
    }

    public async getFollow(followerAlias: string, followeeAlias: string): Promise<DbFollow | null> {
        const params = {
            TableName: this.tableName,
            Key: this.generateKey(followerAlias, followeeAlias),
        };
        const output = await this.client.send(new GetCommand(params));
        return output.Item == undefined
            ? null
            : new DbFollow(
                output.Item[this.attrs.followerAlias],
                output.Item[this.attrs.followeeAlias]
            );
    }

    public async deleteFollow(follow: DbFollow): Promise<void> {
        const params = {
            TableName: this.tableName,
            Key: {
                [this.attrs.followerAlias]: follow.followerAlias,
                [this.attrs.followeeAlias]: follow.followeeAlias
            }
        };

        await this.client.send(new DeleteCommand(params));
    }

    public generateKey(followerAlias: string, followeeAlias: string) {
        return {
            [this.attrs.followerAlias]: followerAlias,
            [this.attrs.followeeAlias]: followeeAlias
        };
    }
}
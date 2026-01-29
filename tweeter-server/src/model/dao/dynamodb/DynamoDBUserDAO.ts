import {UserDAO} from "../UserDAO";
import {DbUser} from "../../entity/DbUser";
import {execSync} from "child_process";
import {
    BatchWriteCommand, BatchWriteCommandInput, BatchWriteCommandOutput,
    DeleteCommand,
    DynamoDBDocumentClient,
    GetCommand,
    PutCommand,
    UpdateCommand
} from "@aws-sdk/lib-dynamodb";
import {DynamoDBClient} from "@aws-sdk/client-dynamodb";
import {HTTP_EXCEPTIONS} from "tweeter-shared";


export class DynamoDBUserDAO implements UserDAO {
    private readonly client = DynamoDBDocumentClient.from(new DynamoDBClient({region: "us-east-2"}));

    readonly tableName = "user";
    readonly attrs = {
        firstName: "firstName",
        lastName: "lastName",
        alias: "alias",
        imageUrl: "imageUrl",
        passwordHash: "passwordHash",
        followerCount: "followerCount",
        followeeCount: "followeeCount"
    };

    public async putUser(user: DbUser): Promise<void> {
        const params = {
            TableName: this.tableName,
            Item: this.generateItem(user)
        };

        await this.client.send(new PutCommand(params));
    }

    public async putUsers(users: DbUser[]): Promise<void> {
        if (users.length == 0) {
            console.log('Zero users to batch write');
            return;
        }

        const params = {
            RequestItems: {
                [this.tableName]: users.map(user => this.createPutUserRequest(user))
            }
        }

        await this.client.send(new BatchWriteCommand(params)).then(async (resp) => {
            await this.putUnprocessedItems(resp, params);
        }).catch(err => {
            throw new Error(HTTP_EXCEPTIONS.internalServerError + `Error while batchwriting users with params ${params}\n${err}`);
        });
    }

    private createPutUserRequest(user: DbUser) {
        return {
            PutRequest: {
                Item: this.generateItem(user)
            }
        };
    }

    private async putUnprocessedItems(resp: BatchWriteCommandOutput, params: BatchWriteCommandInput) {
        if (resp.UnprocessedItems != undefined) {
            let sec = 0.01;
            while (Object.keys(resp.UnprocessedItems).length > 0) {
                console.log(Object.keys(resp.UnprocessedItems.feed).length + ' unprocessed items');

                // @ts-ignore
                params.RequestItems = resp.UnprocessedItems;
                execSync('sleep ' + sec);
                if (sec < 1) sec += 0.1;
                await this.client.send(new BatchWriteCommand(params));
                if (resp.UnprocessedItems == undefined) {
                    break;
                }
            }
        }
    }

    public async updateUser(user: DbUser): Promise<void> {
        const params = {
            TableName: this.tableName,
            Key: {
                [this.attrs.alias]: user.alias
            },
            ExpressionAttributeValues: {
                ":firstName": user.firstName,
                ":lastName": user.lastName,
                ":imageUrl": user.imageUrl,
                ":followerCount": user.followerCount,
                ":followeeCount": user.followeeCount
            },
            UpdateExpression:
                `SET ${this.attrs.firstName} = :firstName, ${this.attrs.lastName} = :lastName, ${this.attrs.imageUrl} = :imageUrl, ${this.attrs.followerCount} = :followerCount, ${this.attrs.followeeCount} = :followeeCount`
        };

        await this.client.send(new UpdateCommand(params));
    }

    public async getUserByAlias(alias: string): Promise<DbUser | null> {
        const params = {
            TableName: this.tableName,
            Key: {
                [this.attrs.alias]: alias
            }
        };

        const output = await this.client.send(new GetCommand(params));
        return output.Item == undefined ? null : new DbUser(
            output.Item[this.attrs.firstName],
            output.Item[this.attrs.lastName],
            output.Item[this.attrs.alias],
            output.Item[this.attrs.imageUrl],
            output.Item[this.attrs.passwordHash],
            output.Item[this.attrs.followerCount],
            output.Item[this.attrs.followeeCount]
        );
    }

    public async deleteUserByAlias(alias: string): Promise<void> {
        const params = {
            TableName: this.tableName,
            Key: {
                [this.attrs.alias]: alias
            }
        };

        await this.client.send(new DeleteCommand(params));
    }

    private generateItem(user: DbUser) {
        return {
            [this.attrs.alias]: user.alias,
            [this.attrs.firstName]: user.firstName,
            [this.attrs.lastName]: user.lastName,
            [this.attrs.passwordHash]: user.passwordHash,
            [this.attrs.imageUrl]: user.imageUrl,
            [this.attrs.followerCount]: user.followerCount,
            [this.attrs.followeeCount]: user.followeeCount
        };
    }
}
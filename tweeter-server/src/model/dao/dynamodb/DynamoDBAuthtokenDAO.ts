import {AuthToken} from "tweeter-shared";
import {AuthTokenDAO} from "../AuthTokenDAO";
import {DeleteCommand, DynamoDBDocumentClient, GetCommand, PutCommand, QueryCommand} from "@aws-sdk/lib-dynamodb";
import {DynamoDBClient} from "@aws-sdk/client-dynamodb";
import {DbAuthToken} from "../../entity/DbAuthToken";

export class DynamoDBAuthTokenDAO implements AuthTokenDAO {
    private readonly client = DynamoDBDocumentClient.from(new DynamoDBClient({region: "us-east-2"}));

    readonly tableName = "authToken";
    readonly attrs = {
        token: "authToken",
        timestamp: "timestamp",
        alias: "alias"
    };

    public async putAuthToken(authToken: DbAuthToken): Promise<void> {
        const params = {
            TableName: this.tableName,
            Item: {
                [this.attrs.token]: authToken.token,
                [this.attrs.timestamp]: authToken.timestamp,
                [this.attrs.alias]: authToken.alias
            }
        };

        await this.client.send(new PutCommand(params));
    }

    public async getAuthToken(authToken: AuthToken): Promise<DbAuthToken | null> {
        const params = {
            TableName: this.tableName,
            Key: this.generateKey(authToken)
        };

        const output = await this.client.send(new GetCommand(params));

        return output.Item == undefined ? null : new DbAuthToken(
            output.Item[this.attrs.token],
            output.Item[this.attrs.timestamp],
            output.Item[this.attrs.alias]
        );
    }

    public async deleteAuthToken(authToken: AuthToken): Promise<void> {
        const params = {
            TableName: this.tableName,
            Key: this.generateKey(authToken)
        };

        await this.client.send(new DeleteCommand(params));
    }

    private generateKey(authToken: AuthToken) {
        return {
            [this.attrs.token]: authToken.token
        };
    }
}
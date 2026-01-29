import {AuthToken, HTTP_EXCEPTIONS, Status, User} from "tweeter-shared";

export class UpdateFeedMessage {
    authToken: AuthToken;
    newStatus: Status;
    followerBatch: string[];

    constructor(authToken: AuthToken, newStatus: Status, followerBatch: string[]) {
        this.authToken = authToken;
        this.newStatus = newStatus;
        this.followerBatch = followerBatch;
    }

    static fromJson(json: JSON): UpdateFeedMessage {
        interface UpdateFeedMessageJson {
            authToken: JSON;
            newStatus: JSON;
            followerBatch: string[];
        }

        const jsonObject: UpdateFeedMessageJson =
            json as unknown as UpdateFeedMessageJson;

        if (jsonObject.authToken == null) {
            throw new Error(HTTP_EXCEPTIONS.badRequest + "authToken is undefined");
        }
        if (jsonObject.newStatus == null) {
            throw new Error(HTTP_EXCEPTIONS.badRequest + "newStatus is undefined");
        }
        if (jsonObject.followerBatch == null) {
            throw new Error(HTTP_EXCEPTIONS.badRequest + "followerBatch is undefined");
        }

        const deserializedToken = AuthToken.fromJson(
            JSON.stringify(jsonObject.authToken)
        );

        if (deserializedToken === null) {
            throw new Error(
                "UpdateFeedMessage, could not deserialize token with json:\n" +
                JSON.stringify(jsonObject.authToken)
            );
        }

        const deserializedStatus = Status.fromJson(JSON.stringify(jsonObject.newStatus));

        if (deserializedStatus === null) {
            throw new Error(
                "UpdateFeedMessage, could not deserialize status with json:\n" +
                JSON.stringify(jsonObject.newStatus)
            );
        }

        return new UpdateFeedMessage(deserializedToken, deserializedStatus, jsonObject.followerBatch);
    }
}
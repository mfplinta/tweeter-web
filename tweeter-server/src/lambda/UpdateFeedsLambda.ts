import {UpdateFeedMessage} from "../sqs/UpdateFeedMessage";
import {StatusService} from "../model/service/StatusService";
import {DB_BACKEND} from "./Common";

export let handler = async (event: any): Promise<void> => {
    for (let i = 0; i < event.Records.length; ++i) {
        const {body, messageId} = event.Records[i];
        console.log(`Received from updateFeedQueue messageId: ${messageId}`);
        const message = UpdateFeedMessage.fromJson(JSON.parse(body));

        await new StatusService(DB_BACKEND).postStatusInFeeds(message.authToken, message.newStatus, message.followerBatch);
    }
};
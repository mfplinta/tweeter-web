import {PostStatusQueueMessage} from "../sqs/PostStatusQueueMessage";
import {SqsClient} from "../sqs/SqsClient";
import {UpdateFeedMessage} from "../sqs/UpdateFeedMessage";
import {FollowService} from "../model/service/FollowService";
import {DB_BACKEND} from "./Common";
import {SQSEvent} from "aws-lambda";

const UPDATE_FEED_QUEUE_URL = "https://sqs.us-east-2.amazonaws.com/905418473105/updateFeedQueue";

export let handler = async (event: SQSEvent): Promise<void> => {
    for (let i = 0; i < event.Records.length; ++i) {
        const {body, messageId} = event.Records[i];
        console.log(`Received from postStatusQueue messageId: ${messageId}`);

        const message = PostStatusQueueMessage.fromJson(JSON.parse(body));
        const sqsClient = new SqsClient();
        const followService = new FollowService(DB_BACKEND);

        let hasMore = false;
        let lastFollowee: string | null = null;

        do {
            let followersPage = await followService.loadMoreFollowersAlias(message.authToken, message.newStatus.user, 100, lastFollowee);

            await sqsClient.sendMessage(UPDATE_FEED_QUEUE_URL, JSON.stringify(
                new UpdateFeedMessage(message.authToken, message.newStatus, followersPage[0])
            ));

            lastFollowee = followersPage[0][followersPage[0].length - 1];
            hasMore = followersPage[1];
        } while (hasMore);
    }
};
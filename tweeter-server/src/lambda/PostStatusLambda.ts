import {
    PostStatusRequest,
    VoidResponse
} from "tweeter-shared";
import {StatusService} from "../model/service/StatusService";
import {DB_BACKEND, performErrorReportingOperation} from "./Common";
import {SqsClient} from "../sqs/SqsClient";
import {PostStatusQueueMessage} from "../sqs/PostStatusQueueMessage";

const POST_STATUS_QUEUE_URL = "https://sqs.us-east-2.amazonaws.com/905418473105/postStatusQueue";

export let handler = async (event: JSON): Promise<VoidResponse> => {
    const request = PostStatusRequest.fromJson(event);

    return await performErrorReportingOperation(async () => {
        await new StatusService(DB_BACKEND).postStatus(request.authToken, request.newStatus);

        await new SqsClient().sendMessage(POST_STATUS_QUEUE_URL, JSON.stringify(
            new PostStatusQueueMessage(request.authToken, request.newStatus)
        ));

        return new VoidResponse(true);
    });
}
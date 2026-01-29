import {SQSClient, SendMessageCommand} from "@aws-sdk/client-sqs";

export class SqsClient {
    private sqsClient: SQSClient = new SQSClient();

    async sendMessage(sqsUrl: string, jsonBody: string): Promise<void> {
        const params = {
            DelaySeconds: 10,
            MessageBody: jsonBody,
            QueueUrl: sqsUrl,
        };

        try {
            const data = await this.sqsClient.send(new SendMessageCommand(params));
            console.log("Success, message sent. MessageID:", data.MessageId);
        } catch (err) {
            throw err;
        }
    }
}
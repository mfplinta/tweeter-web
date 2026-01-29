import {DynamoDBFactory} from "../model/dao/dynamodb/DynamoDBFactory";
import {HTTP_EXCEPTIONS} from "tweeter-shared";

export let performErrorReportingOperation = async <T>(operation: () => Promise<T>): Promise<T> => {
    try {
        return await operation();
    } catch (error) {
        // Rethrow if exception was already acknowledged
        if (
            [
                HTTP_EXCEPTIONS.badRequest,
                HTTP_EXCEPTIONS.notFound,
                HTTP_EXCEPTIONS.conflict,
                HTTP_EXCEPTIONS.unauthorized
            ].some(httpExceptionPrefix => (error as Error).message.includes(httpExceptionPrefix))) {
            throw error;
        }

        throw new Error(HTTP_EXCEPTIONS.internalServerError + (error as Error).message);
    }
}
export const DB_BACKEND = new DynamoDBFactory();
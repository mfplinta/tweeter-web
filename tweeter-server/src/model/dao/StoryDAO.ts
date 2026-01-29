import {DbStory} from "../entity/DbStory";
import {DataPage} from "../entity/DataPage";

export interface StoryDAO {
    putStory(story: DbStory): Promise<void>;

    getPageOfStory(senderAlias: string, pageSize: number, lastStory: DbStory | undefined): Promise<DataPage<DbStory>>;

    deleteStory(story: DbStory): Promise<void>;
}
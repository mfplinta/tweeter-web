import {
    S3Client,
    PutObjectCommand, ObjectCannedACL, DeleteObjectCommand,
} from "@aws-sdk/client-s3";

const BUCKET = "bucket-mfplinta2";
const REGION = "us-east-2";

export class S3DAO {
    public async putFile(name: string, content: Uint8Array): Promise<string> {
        const s3Params = {
            Bucket: BUCKET,
            Key: "image/" + name,
            Body: content,
            ContentType: "image/png",
            ACL: ObjectCannedACL.public_read,
        };

        const client = new S3Client({region: REGION});

        try {
            await client.send(new PutObjectCommand(s3Params));
            return `https://${BUCKET}.s3.${REGION}.amazonaws.com/image/${name}`;
        } catch (error) {
            throw Error("S3 put image failed with: " + error);
        }
    }

    public async deleteFile(fileName: string): Promise<void> {
        const s3Params = {
            Bucket: BUCKET,
            Key: "image/" + fileName
        };

        const client = new S3Client({region: REGION});

        try {
            await client.send(new DeleteObjectCommand(s3Params));
        } catch (error) {
            throw Error("S3 delete image failed with: " + error);
        }
    }
}
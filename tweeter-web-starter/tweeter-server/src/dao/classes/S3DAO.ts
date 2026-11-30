import { S3DAOInterface } from "../interface/S3DAOInterface";

export class S3DAO implements S3DAOInterface {
    putImage(fileName: string, imageStringBase64Encoded: string): Promise<string> {
        throw new Error("Method not implemented.");
    }
    
}
export interface S3DAOInterface {
    putImage(
        fileName: string,
        imageStringBase64Encoded: string
    ): Promise<string>;
}
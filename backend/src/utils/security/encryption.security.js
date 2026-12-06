import CryptoJS from "crypto-js";

//plaintext = phone entered by user
export const encrypt = (plainText) => {
    return CryptoJS.AES.encrypt(plainText, process.env.ENCRYPTION_SECRET).toString();
}

//ciphertext = stored encrypted phone number in DB
export const decrypt = (cipherText) => {
    const bytes = CryptoJS.AES.decrypt(cipherText, process.env.ENCRYPTION_SECRET);
    return bytes.toString(CryptoJS.enc.Utf8);
}
import CryptoJS from "crypto-js";

//plaintext = phone entered by user
export const encrypt = (plainText) => {
    return CryptoJS.AES.encrypt(plainText, "8f9d2a4e1b7c3f0a5e8d2c").toString();
}

//ciphertext = stored encrypted phone number in DB
export const decrypt = (cipherText) => {
    const bytes = CryptoJS.AES.decrypt(cipherText, '8f9d2a4e1b7c3f0a5e8d2c');
    return bytes.toString(CryptoJS.enc.Utf8);
}
import CryptoJS from "crypto-js";
import {getNgrokUrl, updateOrder} from "../http/orderAPI";


function toBase64Unicode(str) {
    return btoa(unescape(encodeURIComponent(str)));
}

// Головна функція оплати LiqPay
export const LiqPayPayment = async (orderId, orderSum) => {
    const publicKey = process.env.REACT_APP_LIQPAY_PUBLIC_KEY;
    const privateKey = process.env.REACT_APP_LIQPAY_PRIVATE_KEY;

    const serverUrl = await getNgrokUrl();

    const data = {
        public_key: publicKey,
        version: 3,
        action: "pay",
        amount: orderSum,
        currency: "UAH",
        description: `Тестова оплата замовлення №${orderId}`,
        order_id: orderId,
        sandbox: 1,
        //result_url: `http://localhost:3000/success?order_id=${orderId}`,

        result_url: "http://localhost:3000/profile/my-orders",
        server_url: `${serverUrl}/api/liqpay-callback`,
    };

    const jsonData = JSON.stringify(data);
    const base64Data = toBase64Unicode(jsonData);
    const signature = CryptoJS.SHA1(privateKey + base64Data + privateKey).toString(CryptoJS.enc.Base64);

    const form = document.createElement("form");
    form.method = "POST";
    form.action = "https://www.liqpay.ua/api/3/checkout";
    form.acceptCharset = "utf-8";

    const dataInput = document.createElement("input");
    dataInput.type = "hidden";
    dataInput.name = "data";
    dataInput.value = base64Data;

    const sigInput = document.createElement("input");
    sigInput.type = "hidden";
    sigInput.name = "signature";
    sigInput.value = signature;

    form.appendChild(dataInput);
    form.appendChild(sigInput);
    document.body.appendChild(form);


    console.log("Submitting form with data:", { base64Data, signature });
    form.submit();
};


// 🔄 Оновлюємо статус замовлення на клієнті до "pending"
// try {
//     await updateOrder(orderId, "pending");
//     console.log("Order status updated to pending");
// } catch (error) {
//     console.error("Не вдалося оновити статус перед оплатою:", error);
//     return;
// }
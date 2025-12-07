import {$authHost, $host} from "./index";
import {jwtDecode} from "jwt-decode";

export const sendVerificationCode = async (email) => {
    await $host.post("api/user/send-verification-code", { email });
};

export const sendPasswordVerificationCode = async (email) => {
    await $host.post("api/user/send-password-reset-code", { email });
};

export const registration = async (email, password, verificationCode) => {
    let firstName = ''
    let lastName = ''
    const {data} = await $host.post('api/user/registration', {firstName, lastName, email, password, verificationCode, role: 'ADMIN'})
    localStorage.setItem('jwt_token', data.jwt_token)
    return jwtDecode(data.jwt_token)
}

export const login = async (email, password) => {
    let firstName = ''
    let lastName = ''
    const {data} = await $host.post('api/user/login', {firstName, lastName, email, password})
    localStorage.setItem('jwt_token', data.jwt_token)

    const decodedToken = jwtDecode(data.jwt_token);
    console.log('Decoded token:', decodedToken);

    return jwtDecode(data.jwt_token)
}

export const resetPassword = async (email, newPassword, verificationCode) => {
    console.log(newPassword, verificationCode)
    const {data} = await $host.post("api/user/resetPassword", {
        email,
        newPassword: newPassword,
        verificationCode: verificationCode
    });

    return data;
};

export const check = async () => {
    const {data} = await $authHost.get('api/user/auth' )
    localStorage.setItem('jwt_token', data.jwt_token)

    const decodedToken = jwtDecode(data.jwt_token);
    console.log('Decoded token!:', decodedToken);

    return jwtDecode(data.jwt_token)
}

export const updateFirstName = async (userId, firstName) => {
    const { data } = await $authHost.post('api/user/newFirstName', { userId, firstName });
    localStorage.setItem('jwt_token', data.jwt_token);

    return jwtDecode(data.jwt_token)
};

export const updateMiddleName = async (userId, middleName) => {
    const { data } = await $authHost.post('api/user/newMiddleName', { userId, middleName });
    localStorage.setItem('jwt_token', data.jwt_token);

    return jwtDecode(data.jwt_token)
};

export const updateLastName = async (userId, lastName) => {
    const { data } = await $authHost.post('api/user/newLastName', { userId, lastName });
    localStorage.setItem('jwt_token', data.jwt_token);

    return jwtDecode(data.jwt_token)
};

export const updateEmail = async (userId, email) => {
    const { data } = await $authHost.post('api/user/newEmail', { userId, email });
    localStorage.setItem('jwt_token', data.jwt_token);

    return jwtDecode(data.jwt_token)
};

export const updatePhoneNumber = async (userId, phoneNumber) => {
    const { data } = await $authHost.post('api/user/newPhoneNumber', { userId, phoneNumber });
    localStorage.setItem('jwt_token', data.jwt_token);

    return jwtDecode(data.jwt_token)
};

export const updatePassword = async (userId, password, newPassword) => {
    const { data } = await $authHost.post('api/user/newPassword', { userId, password, newPassword });
    return jwtDecode(data.jwt_token)
};

export const getUserInfo = async (userIds) => {
    try {
        const queryParam = Array.isArray(userIds) ? userIds.join(',') : userIds;
        const { data } = await $authHost.get(`api/user/${queryParam}`);
        return data;
    } catch (error) {
        console.error("Error fetching user info:", error);
        throw error;
    }
};

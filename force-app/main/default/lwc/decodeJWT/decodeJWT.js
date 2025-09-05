export function decodeJWT(token){
    let istokenExpired = true;
    const encdodedStrings = token.split('.');
    const payload = JSON.parse(atob(encdodedStrings[1]));
    istokenExpired = Math.floor(new Date().getTime() / 1000) >=  payload?.exp;

    return {
        istokenExpired : istokenExpired,
        payload : payload
    }
}
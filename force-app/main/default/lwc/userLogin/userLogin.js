import { LightningElement } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';
import { decodeJWT } from 'c/decodeJWT';
import login from '@salesforce/apex/UserController.login';
import eCommerce from '@salesforce/resourceUrl/eCommerce';
import LOGIN_BANNER from '@salesforce/resourceUrl/LOGIN_BANNER';
import getUserPrimaryAddressDetails from '@salesforce/apex/UserController.getUserPrimaryAddressDetails';

export default class UserLogin extends NavigationMixin(LightningElement) {
    eCommerceLogo = eCommerce;
    loginBanner = LOGIN_BANNER;
    userId;
    firstName;
    loginErrorMessage;

    loginHandler() {

        let userDetails = {};
        const userLoginInputs = this.template.querySelectorAll(".login-input");
        let reportValidation = false;
        userLoginInputs.forEach(item => {
            userDetails[item.name.toLowerCase()] = item.value;
            if (!item.value) {
                item.setCustomValidity(`${item.name} is required !`);
                reportValidation = true;
            } else {
                item.setCustomValidity("");
            }
            item.reportValidity();
        });

        if (reportValidation) {
            return;
        }

        login({ userDetails: JSON.stringify(userDetails) })
            .then(result => {
                console.log('Result : ' + JSON.stringify(result));
                if (result.statusCode === 200) {
                    const response = JSON.parse(result.responseBody);
                    const accessToken = response?.accesstoken;
                    if (accessToken) {
                        this.getJWTPayload(accessToken);
                        this.getPrimaryAddressDetails();
                        this.navigateToHomePage();
                    }
                } else if (result.statusCode === 404) {
                    console.log(result.responseBody.message);
                    this.loginErrorMessage = result.responseBody.message;
                }
            }).catch(error => {
                console.log(error);
                this.loginErrorMessage = "Please check your username and password. If you still can't log in, contact your Salesforce administrator.";
            });
    }
    
    navigateToHomePage() {
        try {
            this[NavigationMixin.Navigate]({
                type: 'standard__webPage',
                attributes: {
                    url: '/'
                }
            });
        } catch (error) {
            console.error(error);
        }
    }

    getJWTPayload(jwtToken) {
        console.log("Token : " + jwtToken);
        sessionStorage.setItem('ecommerce-jwtToken', jwtToken);
        const tokenPayload = decodeJWT(jwtToken);
        console.log('Token Payload : ' + JSON.stringify(tokenPayload));
        if (tokenPayload?.payload) {
            sessionStorage.setItem('ecommerce-userinfo', JSON.stringify({
                userId : tokenPayload.payload?.userId,
                username : tokenPayload.payload?.firstName,
                email : tokenPayload.payload?.email
            }));
            this.userId = tokenPayload.payload?.userId;
        }
    }

    getPrimaryAddressDetails(){
        getUserPrimaryAddressDetails({ userId: this.userId})
        .then(result => {
            if(result.statusCode === 200){
                const response = JSON.parse(result.responseBody);
                sessionStorage.setItem('ecommerce-primary-address', JSON.stringify(response.data));
                console.log('Primary Address Details : '+ JSON.stringify(result));
            }
        }).catch(error => {
            console.error(error);
        });
    }

}